import { useEffect, useState } from 'react'
import { get, set } from 'idb-keyval'
import { useRows } from './lib/store'
import { addDef } from './lib/defs'
import { checkShortcut, useCustoms } from './features/symbolwriter/customs'

// the file picker is missing from TypeScript's own types
type Handle = FileSystemFileHandle & {
  queryPermission: (o: object) => Promise<string>
  requestPermission: (o: object) => Promise<string>
}
type Pickers = {
  showSaveFilePicker?: (o: object) => Promise<Handle>
  showOpenFilePicker?: (o: object) => Promise<Handle[]>
}
const pickers = window as unknown as Pickers
const KEY = 'mathwriter-data-file'
const TYPES = [{ description: 'JSON', accept: { 'application/json': ['.json'] } }]
const button = 'rounded border border-slate-600 px-2 py-1 text-xs font-normal'

// adds what is in the file to what the app already has
async function load(handle: Handle) {
  const text = await (await handle.getFile()).text()
  if (!text.trim()) return
  const data = JSON.parse(text)

  let defs = useRows.getState().defs
  for (const d of data.defs ?? []) {
    try {
      defs = addDef(defs, d.code, d.note)
    } catch {
      // skip a broken item
    }
  }
  useRows.getState().setDefs(defs)

  const items = { ...useCustoms.getState().items }
  for (const [key, value] of Object.entries(data.shortcuts ?? {})) {
    if (!checkShortcut(key, value)) items[key] = value as string
  }
  useCustoms.getState().setItems(items)
}

async function write(handle: Handle) {
  const data = { defs: useRows.getState().defs, shortcuts: useCustoms.getState().items }
  const file = await handle.createWritable()
  await file.write(JSON.stringify(data, null, 2))
  await file.close()
}

export default function FileSync() {
  const [handle, setHandle] = useState<Handle | null>(null)
  const [ready, setReady] = useState(false) // true = allowed to write
  const [message, setMessage] = useState('')

  // remember the file from last time
  useEffect(() => {
    get<Handle>(KEY).then(async (h) => {
      if (!h) return
      setHandle(h)
      setReady((await h.queryPermission({ mode: 'readwrite' })) === 'granted')
    })
  }, [])

  // save whenever functions or shortcuts change
  useEffect(() => {
    if (!handle || !ready) return
    let timer = 0
    let queue = Promise.resolve()
    const save = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        queue = queue
          .then(() => write(handle))
          .then(() => setMessage('Saved ✓'))
          .catch(() => setMessage('Could not save'))
      }, 500)
    }
    save()
    const stopRows = useRows.subscribe((s, old) => s.defs !== old.defs && save())
    const stopCustoms = useCustoms.subscribe(save)
    return () => {
      clearTimeout(timer)
      stopRows()
      stopCustoms()
    }
  }, [handle, ready])

  if (!pickers.showSaveFilePicker) return null // this browser cannot do it

  const connect = async (isNew: boolean) => {
    try {
      const h = isNew
        ? await pickers.showSaveFilePicker!({ suggestedName: 'mathwriter-data.json', types: TYPES })
        : (await pickers.showOpenFilePicker!({ types: TYPES }))[0]
      if ((await h.requestPermission({ mode: 'readwrite' })) !== 'granted') return
      if (!isNew) await load(h) // a broken file stops here and is not overwritten
      await set(KEY, h)
      setHandle(h)
      setReady(true)
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setMessage('Cannot read this file')
    }
  }

  const reconnect = async () => {
    if (!handle || (await handle.requestPermission({ mode: 'readwrite' })) !== 'granted') return
    try {
      await load(handle)
      setReady(true)
    } catch {
      setMessage('Cannot read this file')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {handle && !ready && <button className={button} onClick={reconnect}>Reconnect {handle.name}</button>}
      {handle && ready && <span className="text-xs font-normal text-slate-400">{handle.name} {message}</span>}
      {!ready && message && <span className="text-xs text-red-400">{message}</span>}
      <button className={button} onClick={() => connect(true)}>New data file</button>
      <button className={button} onClick={() => connect(false)}>Open data file</button>
    </div>
  )
}
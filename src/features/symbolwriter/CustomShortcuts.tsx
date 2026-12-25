import { useState, type ChangeEvent } from 'react'
import { checkShortcut, useCustoms } from './customs'
import { run } from './editorDom'

const field = 'w-full rounded bg-slate-900 border border-slate-700 px-2 py-1'
const button = 'rounded border border-slate-600 px-2 py-1 text-xs cursor-pointer'

export default function CustomShortcuts() {
  const { items, setItems } = useCustoms()
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [message, setMessage] = useState('')

  const save = () => {
    const key = name.trim().startsWith('/') ? name.trim() : `/${name.trim()}`
    const error = checkShortcut(key, text)
    if (error) return setMessage(error)
    setItems({ ...items, [key]: text })
    setName('')
    setText('')
    setMessage('')
  }

  const remove = (key: string) => {
    const next = { ...items }
    delete next[key]
    setItems(next)
  }

  const exportFile = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'mathwriter-shortcuts.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const importFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    try {
      const data: unknown = JSON.parse(await file.text())
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('bad file')
      const next = { ...items }
      let skipped = 0
      for (const [key, value] of Object.entries(data)) {
        if (checkShortcut(key, value)) skipped++
        else next[key] = value as string
      }
      setItems(next)
      setMessage(skipped ? `${skipped} item(s) skipped` : 'Imported')
    } catch {
      setMessage('Cannot read this JSON file')
    }
    input.value = ''
  }

  return (
    <details className="rounded border border-slate-700 p-2">
      <summary className="cursor-pointer font-semibold">My shortcuts ({Object.keys(items).length})</summary>
      <div className="mt-2 flex flex-col gap-2">
        <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="/myname" />
        <textarea className={field} value={text} onChange={(e) => setText(e.target.value)} placeholder="AKILA CHATHUMYA" rows={2} />
        <button onClick={save} className="rounded bg-blue-600 py-1">Save</button>
        {message && <p className="text-xs text-amber-400">{message}</p>}

        <div className="flex gap-2">
          <button onClick={exportFile} className={button}>Export</button>
          <label className={button}>
            Import
            <input type="file" accept=".json" onChange={importFile} className="hidden" />
          </label>
        </div>

        {Object.entries(items).map(([key, value]) => (
          <div key={key} className="flex items-center gap-2 rounded border border-slate-700 px-2 py-1">
            <button
              className="flex-1 min-w-0 truncate text-left"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => run('insertText', value)}
            >
              <code className="text-blue-400">{key}</code> {value}
            </button>
            <button onClick={() => remove(key)} title="Delete" className="text-red-400">✕</button>
          </div>
        ))}
      </div>
    </details>
  )
}
import { useState, type ChangeEvent } from 'react'
import { useRows } from '../../lib/store'
import { addDef } from '../../lib/defs'

const field = 'w-full rounded bg-slate-900 border border-slate-700 px-2 py-1'

export default function SidePanel() {
  const { defs, setDefs } = useRows()
  const [name, setName] = useState('')
  const [value, setValue] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const save = () => {
  try {
    setDefs(addDef(defs, `${name.trim()} = ${value}`, note))
    setName('')
    setValue('')
    setNote('')
    setError('')
  } catch (e) {
    setError((e as Error).message)
  }
}

const exportDefs = () => {
  const blob = new Blob([JSON.stringify(defs, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'mathwriter-functions.json'
  a.click()
  URL.revokeObjectURL(url)
}


const importDefs = async (e: ChangeEvent<HTMLInputElement>) => {
  const input = e.target
  const file = input.files?.[0]
  if (!file) return
  try {
    const list: unknown = JSON.parse(await file.text())
    if (!Array.isArray(list)) throw new Error('Not a list')
    let next = defs
    let skipped = 0
    for (const d of list) {
      try {
        next = addDef(next, d.code, d.note)
      } catch {
        skipped++
      }
    }
    setDefs(next)
    setError(skipped ? `${skipped} item(s) skipped` : '')
  } catch {
    setError('Cannot read this JSON file')
  }
  input.value = '' // allows choosing the same file again
}

  return (
    <div className="flex flex-col gap-2">
      <h2 className="font-semibold">Variables & Functions</h2>
      <input className={field} placeholder="Name: a or bmi(w,h)" value={name} onChange={(e) => setName(e.target.value)} />
      <input className={field} placeholder="Value: 20 or w/h^2" value={value} onChange={(e) => setValue(e.target.value)} />
      <input className={field} placeholder="Description (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      <button onClick={save} className="rounded bg-blue-600 py-1 hover:bg-blue-500">Save</button>
      {error && <p className="text-red-400 text-xs">{error}</p>}

      <div className="flex gap-2 text-xs">
      <button onClick={exportDefs} className="rounded border border-slate-600 px-2 py-1">
        Export
      </button>
      <label className="rounded border border-slate-600 px-2 py-1 cursor-pointer">
        Import
        <input type="file" accept=".json" onChange={importDefs} className="hidden" />
      </label>
      <button
        onClick={() => confirm('Delete all saved items?') && setDefs([])}
        className="rounded border border-red-800 text-red-400 px-2 py-1"
      >
        Delete all
      </button>
      </div>

      {defs.map((d) => (
        <div key={d.code} className="flex gap-2 rounded border border-slate-700 p-2">
          <div className="flex-1 min-w-0 break-words">
            <code>{d.code}</code>
            {d.note && <div className="text-xs text-slate-400">{d.note}</div>}
          </div>
          <button onClick={() => setDefs(defs.filter((o) => o !== d))} title="Delete" className="text-red-400">✕</button>
        </div>
      ))}
    </div>
  )
}
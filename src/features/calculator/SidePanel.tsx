import { useState } from 'react'
import { all, create } from 'mathjs'
import { useRows } from '../../lib/store'
import { savedScope } from '../../lib/evaluate'

const math = create(all)
const field = 'w-full rounded bg-slate-900 border border-slate-700 px-2 py-1'

export default function SidePanel() {
  const { defs, setDefs } = useRows()
  const [name, setName] = useState('')
  const [value, setValue] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const save = () => {
    // "a" is a variable, "bmi(w,h)" is a function
    const match = name.trim().match(/^([A-Za-z_]\w*)(\([\w\s,]+\))?$/)
    if (!match) return setError('Name: a or bmi(w,h)')
    const id = match[1]
    if (id === 'x' || id === 'y') return setError('x, y are for the graph')
    if (id in math) return setError(`"${id}" is already used by maths`)

    const code = `${name.trim()} = ${value}`
    const others = defs.filter((d) => d.code.match(/^\w+/)?.[0] !== id)
    try {
      math.parse(code).compile().evaluate(savedScope(others))
    } catch (e) {
      return setError((e as Error).message)
    }
    setDefs([...others, { code, note }])
    setName('')
    setValue('')
    setNote('')
    setError('')
  }

  return (
    <div className="flex flex-col gap-2">
      <h2 className="font-semibold">Variables & Functions</h2>
      <input className={field} placeholder="Name: a or bmi(w,h)" value={name} onChange={(e) => setName(e.target.value)} />
      <input className={field} placeholder="Value: 20 or w/h^2" value={value} onChange={(e) => setValue(e.target.value)} />
      <input className={field} placeholder="Description (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      <button onClick={save} className="rounded bg-blue-600 py-1 hover:bg-blue-500">Save</button>
      {error && <p className="text-red-400 text-xs">{error}</p>}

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
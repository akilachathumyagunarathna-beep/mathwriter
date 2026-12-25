import { useState } from 'react'
import { evaluateRows } from '../../lib/evaluate'
import { toTex } from '../../lib/tex'
import MathView from './MathView'

export default function Rows() {
  const [inputs, setInputs] = useState([''])
  const results = evaluateRows(inputs)

  const update = (i: number, text: string) =>
    setInputs(inputs.map((old, n) => (n === i ? text : old)))

  return (
    <div className="flex flex-col gap-2">
      {inputs.map((input, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-6 text-slate-500">{i + 1}</span>
          <input
            autoFocus
            value={input}
            onChange={(e) => update(i, e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setInputs([...inputs, ''])}
            className="flex-1 min-w-0 rounded bg-slate-900 border border-slate-700 px-2 py-1 font-mono"
          />
          <span className="w-48 overflow-x-auto overflow-y-hidden">
            <MathView tex={toTex(input)} />
          </span>
          <span className={`w-40 truncate text-right ${results[i].status === 'error' ? 'text-red-400' : ''}`}>
            {results[i].answer}
          </span>
          <span className="w-12 text-xs text-blue-400">{results[i].status}</span>
        </div>
      ))}

      <button onClick={() => setInputs([...inputs, ''])}className="self-center w-1/2 rounded border border-slate-600 bg-slate-800 py-1 hover:bg-slate-700" >
        + Add row
      </button>
    </div>
  )
}
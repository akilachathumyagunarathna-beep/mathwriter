import { useRows } from '../../lib/store'
import { evaluateRows, savedScope } from '../../lib/evaluate'
import { toTex } from '../../lib/tex'
import MathView from './MathView'
import { addDef } from '../../lib/defs'
import { getCurves } from '../../lib/plot'
import SuggestInput from './SuggestInput'

export default function Rows() {
const { inputs, setInputs, defs, setDefs } = useRows()
const { hidden, toggleGraph } = useRows()
const autoSave = (text: string) => {
  try {
    setDefs(addDef(defs, text))
  } catch {
    // not a variable or function: nothing to save
  }
}
  const results = evaluateRows(inputs, savedScope(defs))
  const curves = getCurves(inputs, defs)
  const update = (i: number, text: string) =>
    setInputs(inputs.map((old, n) => (n === i ? text : old)))
  const remove = (i: number) => {
  const rest = inputs.filter((_, n) => n !== i)
  setInputs(rest.length ? rest : [''])
}

  return (
    <div className="flex flex-col gap-2">
      {inputs.map((input, i) => (
        <div key={i} className="calc-row flex items-center gap-2">
          <span className="w-6 text-slate-500">{i + 1}</span>
          <button onClick={() => toggleGraph(input)}title="Graph on / off"className={`w-5 ${hidden.includes(input) ? 'opacity-30' : ''}`}style={{ color: curves.find((c) => c.label === input)?.color ?? 'transparent' }}>
            ●
          </button>
          <SuggestInput
            autoFocus
            value={input}
            onChange={(e) => update(i, e.target.value)}
            onBlur={() => autoSave(input)}
            onKeyDown={(e) => e.key === 'Enter' && setInputs([...inputs, ''])}
            className="flex-1 min-w-0 rounded bg-slate-900 border border-slate-700 px-2 py-1 font-mono"
          />
          <span className="w-48 overflow-x-auto overflow-y-hidden">
            <MathView tex={toTex(input)} />
          </span>
          <span className={`w-40 truncate text-right ${results[i].status === 'error' ? 'text-red-400' : ''}`}>
            {results[i].status !== 'error' && /[\^/*[]/.test(results[i].answer) ? (
              <MathView tex={toTex(results[i].answer) || results[i].answer} />
            ) : (
              results[i].answer
            )}
          </span>
          <span className="w-12 text-xs text-blue-400">{results[i].status}</span>

          <button onClick={() => update(i, '')} title="Clear" className="px-2 py-1 rounded text-slate-400 hover:bg-slate-700">
                ⌫
          </button>
          <button onClick={() => remove(i)} title="Delete row" className="px-2 py-1 rounded text-red-400 hover:bg-red-950">
            ✕
          </button>
          <button onClick={() => navigator.clipboard.writeText(results[i].status === 'error' ? input : results[i].answer || input)} title="Copy" className="px-2 py-1 rounded text-slate-400 hover:bg-slate-700 active:text-green-400">
             ⧉
          </button>

        </div>
      ))}

      <div className="sticky -bottom-3 flex justify-center gap-2 bg-[#1a1d24] py-2">
          <button
            onClick={() => setInputs([...inputs, ''])}
            className="w-1/2 rounded border border-slate-600 bg-slate-800 py-1 hover:bg-slate-700"
          >
            + Add row
          </button>
          <button
            onClick={() => confirm('Clear all rows?') && setInputs([''])}
            className="rounded border border-red-800 px-3 py-1 text-red-400 hover:bg-red-950"
          >
            Clear all
          </button>
      </div>
    </div>
  )
}
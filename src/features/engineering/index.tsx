import { useState } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import type { Feature } from '../registry'
import { FORMULAS, type Formula } from './formulas'
import { MECHATRONICS } from './mechatronics'

const ALL = [...FORMULAS.map((f) => ({ ...f, group: 'Electrical' })), ...MECHATRONICS]
const GROUPS = ['All', ...new Set(ALL.map((f) => f.group))]

const round = (n: number) => String(Number(n.toPrecision(4)))

function Card({ formula }: { formula: Formula }) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(formula.fields.map((f) => [f.key, String(f.value)])),
  )

  let error = ''
  let results: ReturnType<Formula['solve']> = []
  try {
    const numbers = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, Number(v)]))
   if (Object.values(values).some((v) => v.trim() === '')) throw new Error('Fill in every box')
    if (!formula.signed && Object.values(numbers).some((n) => !(n > 0))) throw new Error('Enter numbers above 0')
    results = formula.solve(numbers)
  } catch (e) {
    error = (e as Error).message
  }

  const report = [
    formula.title,
    ...formula.fields.map((f) => `${f.label}: ${values[f.key]}`),
    ...results.map((r) => `${r.label} = ${round(r.value)} ${r.unit}`),
  ].join('\n')

  return (
    <section className="flex flex-col gap-2 rounded-lg border border-slate-700 bg-[#1a1d24] p-3">
      <h2 className="font-semibold text-blue-400">{formula.title}</h2>
      <div dangerouslySetInnerHTML={{ __html: katex.renderToString(formula.tex, { throwOnError: false }) }} />
      {formula.fields.map((f) => (
        <label key={f.key} className="flex items-center justify-between gap-2">
          {f.label}
          <input
            type="number"
            step="any"
            value={values[f.key]}
            onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
            className="w-28 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-right"
          />
        </label>
      ))}
      {error && <p className="text-red-400">{error}</p>}
      {results.map((r) => (
        <div key={r.label} className="flex justify-between border-t border-slate-700 pt-1">
          <span>{r.label}</span>
          <b>{round(r.value)} {r.unit}</b>
        </div>
      ))}
      <p className="text-xs text-slate-400">{formula.note}</p>
      <button
        onClick={() => navigator.clipboard.writeText(report)}
        disabled={!results.length}
        className="self-end rounded border border-slate-600 px-2 py-1 text-xs disabled:opacity-40"
      >
        ⧉ Copy report
      </button>
    </section>
  )
}

function Engineering() {
  const [search, setSearch] = useState('')
  const shown = search.trim().toLowerCase()
  const [group, setGroup] = useState('All')

  return (
    <div className="flex flex-col gap-3 p-3">
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search: motor, voltage drop..."
        className="max-w-sm rounded border border-slate-700 bg-slate-900 px-2 py-1"/>

            <a
            href={`${import.meta.env.BASE_URL}MathWriter-Engineering-Guide.pdf`}
            download
            className="self-start rounded border border-slate-600 px-3 py-1">
            ⬇ Calculator guide (PDF)
            </a>

        <div className="flex flex-wrap gap-2">
        {GROUPS.map((g) => (
            <button
            key={g}
            onClick={() => setGroup(g)}
            className={`rounded-full border px-3 py-1 ${g === group ? 'border-blue-500 bg-blue-600 text-white' : 'border-slate-700'}`}
            >
            {g}
            </button>
        ))}
        </div>

      <p className="text-xs text-amber-400">
        For estimating and learning. Check designs against the relevant standard and manufacturer data.
      </p>
      <div className="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {ALL.map((f) => (
          // hidden, not removed, so typed values stay while searching
          <div key={f.title} hidden={(group !== 'All' && f.group !== group) || !f.title.toLowerCase().includes(shown)}>
            <Card formula={f} />
          </div>
        ))}
      </div>
    </div>
  )
}

const feature: Feature = { id: 'engineering', title: 'Engineering', order: 2.5, Screen: Engineering }

export default feature
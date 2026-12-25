import { useState } from 'react'
import { insertHtml } from './editorDom'
import { graphSvg } from './graphSvg'

const field = 'rounded bg-slate-900 border border-slate-700 px-2 py-1'

export default function GraphBox({ onDone }: { onDone: () => void }) {
  const [text, setText] = useState('sin(x); x/2')
  const [range, setRange] = useState(['-10', '10', '-5', '5'])
  const [error, setError] = useState('')

  const insert = () => {
    const [x0, x1, y0, y1] = range.map(Number)
    if (!(x0 < x1 && y0 < y1)) return setError('Check the ranges')
    try {
      const svg = graphSvg(text.split(';').filter((s) => s.trim()), x0, x1, y0, y1)
      insertHtml(`<span class="obj" contenteditable="false" style="width:360px">${svg}</span>&nbsp;`)
      onDone()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded border border-slate-700 p-2">
      <input className={`${field} font-mono`} value={text} onChange={(e) => setText(e.target.value)} placeholder="x^2; 2x+1" />
      {['x min', 'x max', 'y min', 'y max'].map((label, i) => (
        <label key={label} className="text-xs">
          {label}
          <input className={`${field} w-16 ml-1`} value={range[i]} onChange={(e) => setRange(range.map((v, n) => (n === i ? e.target.value : v)))} />
        </label>
      ))}
      <button onClick={insert} className="rounded bg-blue-600 px-3 py-1">Insert graph</button>
      {error && <span className="text-red-400">{error}</span>}
    </div>
  )
}
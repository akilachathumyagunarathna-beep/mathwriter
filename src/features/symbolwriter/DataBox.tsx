import { useMemo, useState, type ChangeEvent } from 'react'
import { insertHtml } from './editorDom'
import { parseTable } from './dataStats'
import { drawChart, type Options } from './dataChart'

const field = 'rounded bg-slate-900 border border-slate-700 px-2 py-1'
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const SAMPLE = `hours,score,result
1,35,fail
2,42,fail
3,50,pass
4,58,pass
5,62,pass
6,75,pass
7,79,pass
8,91,pass`

export default function DataBox({ onDone }: { onDone: () => void }) {
  const [text, setText] = useState(SAMPLE)
  const [withTable, setWithTable] = useState(false)
  const [o, setO] = useState<Options>({ type: 'scatter', x: 0, y: 1, group: -1, fit: true, clusters: 0, bins: 5 })
  const change = (part: Partial<Options>) => setO({ ...o, ...part })

  const result = useMemo(() => {
    try {
      const table = parseTable(text)
      const last = table.headers.length - 1
      const safe = { ...o, x: Math.min(o.x, last), y: Math.min(o.y, last), group: Math.min(o.group, last) }
      return { table, ...drawChart(table, safe), error: '' }
    } catch (e) {
      return { table: null, image: '', summary: '', error: (e as Error).message }
    }
  }, [text, o])

  const headers = result.table?.headers ?? []

  const openFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) setText(await file.text())
  }

  const insert = () => {
    if (!result.table) return
    const row = (cells: string[], tag: string) => `<tr>${cells.map((c) => `<${tag}>${escapeHtml(c)}</${tag}>`).join('')}</tr>`
    const table = withTable
      ? `<table><tbody>${row(headers, 'th')}${result.table.rows.map((r) => row(r, 'td')).join('')}</tbody></table>`
      : ''
    const note = result.summary ? `<div>${escapeHtml(result.summary)}</div>` : ''
    insertHtml(`${table}<img src="${result.image}" style="width:420px;max-width:100%">${note}<div><br></div>`)
    onDone()
  }

  const columns = (value: number, set: (n: number) => void, label: string) => (
    <label>
      {label}{' '}
      <select className={field} value={value} onChange={(e) => set(Number(e.target.value))}>
        {headers.map((h, i) => <option key={i} value={i}>{h}</option>)}
      </select>
    </label>
  )

  return (
    <div className="flex max-h-[55vh] flex-col gap-2 overflow-y-auto rounded border border-slate-700 p-2">
      <textarea className={`${field} shrink-0 font-mono`} rows={6} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="flex flex-wrap items-center gap-2">
        <label className="cursor-pointer text-blue-400">
          Open CSV
          <input type="file" accept=".csv,.txt,.tsv" onChange={openFile} className="hidden" />
        </label>
        <select className={field} value={o.type} onChange={(e) => change({ type: e.target.value as Options['type'] })}>
          <option value="scatter">Scatter (dots)</option>
          <option value="line">Line</option>
          <option value="bar">Bar</option>
          <option value="pie">Pie</option>
          <option value="histogram">Histogram</option>
        </select>
        {o.type !== 'histogram' && columns(o.x, (x) => change({ x }), 'X')}
        {columns(o.y, (y) => change({ y }), o.type === 'histogram' ? 'Column' : 'Y')}
        {o.type === 'scatter' && (
          <>
            <label>
              Colour by{' '}
              <select className={field} value={o.group} onChange={(e) => change({ group: Number(e.target.value) })}>
                <option value={-1}>none</option>
                {headers.map((h, i) => <option key={i} value={i}>{h}</option>)}
              </select>
            </label>
            <label><input type="checkbox" checked={o.fit} onChange={(e) => change({ fit: e.target.checked })} /> Regression line</label>
            <label>
              Clusters{' '}
              <select className={field} value={o.clusters} onChange={(e) => change({ clusters: Number(e.target.value) })}>
                {[0, 2, 3, 4, 5].map((k) => <option key={k} value={k}>{k || 'off'}</option>)}
              </select>
            </label>
          </>
        )}
        {o.type === 'histogram' && (
          <label>
            Bins <input type="number" min={2} max={30} value={o.bins} className={`${field} w-16`} onChange={(e) => change({ bins: Math.min(30, Math.max(2, Number(e.target.value) || 2)) })} />
          </label>
        )}
        <label><input type="checkbox" checked={withTable} onChange={(e) => setWithTable(e.target.checked)} /> Insert table too</label>
        <button onClick={insert} disabled={!result.table} className="rounded bg-blue-600 px-3 py-1 disabled:opacity-40">Insert</button>
      </div>
      {result.error && <p className="text-red-400">{result.error}</p>}
      {result.summary && <p className="font-mono">{result.summary}</p>}
      {result.image && <img src={result.image} alt="preview" className="w-full max-w-md shrink-0 rounded bg-white" />}
    </div>
  )
}
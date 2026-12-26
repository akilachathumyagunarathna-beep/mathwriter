import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import JXG from 'jsxgraph'
import '../../../node_modules/jsxgraph/distrib/jsxgraph.css'
import { useRows } from '../../lib/store'
import { getCurves } from '../../lib/plot'
import { useSettings } from '../../lib/settings'

const HOME: [number, number, number, number] = [-10, 6, 10, -6] // left, top, right, bottom
const LABELS = ['x min', 'x max', 'y min', 'y max']

export default function Graph() {
  const { inputs, defs, hidden } = useRows()
  const box = useRef<HTMLDivElement>(null)
  const board = useRef<JXG.Board | null>(null)
  const [range, setRange] = useState(['-10', '10', '-6', '6'])

  const [full, setFull] = useState(false)

// Esc leaves full screen
useEffect(() => {
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false)
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
}, [])

  // create the board once
  useEffect(() => {
    const b = JXG.JSXGraph.initBoard(box.current!, {
      boundingbox: HOME,
      axis: true,
      grid: useSettings.getState().grid,
      showCopyright: false,
      showNavigation: false,
      pan: { enabled: true, needShift: false },
      zoom: { wheel: true, needShift: false },
    })
    // keep the boxes in step with mouse zoom and pan
    b.on('update', () => {
      const [left, top, right, bottom] = b.getBoundingBox()
      const next = [left, right, bottom, top].map((v) => String(Number(v.toFixed(2))))
      setRange((old) => (old.join() === next.join() ? old : next))
    })
    board.current = b
    return () => {
      board.current = null
      JXG.JSXGraph.freeBoard(b)
    }
  }, [])

  // redraw the curves when rows change (zoom and pan stay)
  useEffect(() => {
    const b = board.current!
    const drawn = getCurves(inputs, defs)
      .filter((c) => !hidden.includes(c.label))
      .map((c) =>
        b.create('functiongraph', [c.fn], {
          strokeColor: c.color,
          strokeWidth: 2,
          highlight: false,
        }),
      )
    return () => {
      if (board.current === b) drawn.forEach((d) => b.removeObject(d))
    }
  }, [inputs, defs, hidden])

  const apply = (e: SubmitEvent) => {
    e.preventDefault()
    const [x0, x1, y0, y1] = range.map(Number)
    if (x0 < x1 && y0 < y1) board.current?.setBoundingBox([x0, y1, x1, y0], false)
  }

  return (
    <div className={full ? 'fixed inset-0 z-50 flex flex-col gap-2 bg-[#111318] p-3' : 'flex flex-col gap-2'}>
      <form onSubmit={apply} className="flex flex-wrap items-center gap-2 text-xs">
        {LABELS.map((label, i) => (
          <label key={label} className="flex items-center gap-1">
            {label}
            <input
              value={range[i]}
              onChange={(e) => setRange(range.map((v, n) => (n === i ? e.target.value : v)))}
              className="w-20 rounded bg-slate-900 border border-slate-700 px-2 py-1"
            />
          </label>
        ))}
        <button className="rounded bg-blue-600 px-3 py-1">Apply</button>
        <button
          type="button"
          onClick={() => board.current?.setBoundingBox(HOME, false)}
          className="rounded border border-slate-600 px-3 py-1"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={() => setFull(!full)}
          className="ml-auto rounded border border-slate-600 px-3 py-1"
        >
          {full ? '✕ Exit' : '⛶ Full screen'}
        </button>
      </form>
      <div ref={box} className={`jxgbox w-full bg-white ${full ? 'flex-1 min-h-0' : 'h-80'}`} />
    </div>
  )
}
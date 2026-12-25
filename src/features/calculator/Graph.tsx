import { useEffect, useRef } from 'react'
import JXG from 'jsxgraph'
import '../../../node_modules/jsxgraph/distrib/jsxgraph.css'
import { useRows } from '../../lib/store'
import { getCurves } from '../../lib/plot'

const COLORS = ['#7c3aed', '#059669', '#dc2626', '#2563eb', '#d97706']

export default function Graph() {
  const inputs = useRows((s) => s.inputs)
  const defs = useRows((s) => s.defs)
  const box = useRef<HTMLDivElement>(null)
  const board = useRef<JXG.Board | null>(null)

  // create the board once
  useEffect(() => {
    const b = JXG.JSXGraph.initBoard(box.current!, {
      boundingbox: [-10, 6, 10, -6],
      axis: true,
      showCopyright: false,
      pan: { enabled: true, needShift: false },
      zoom: { wheel: true, needShift: false },
    })
    board.current = b
    return () => {
  board.current = null // tell the other effect this board is gone
  JXG.JSXGraph.freeBoard(b)
}
  }, [])

  // redraw the curves when rows change (zoom and pan stay)
  useEffect(() => {
    const b = board.current!
    const drawn = getCurves(inputs, defs).map((c, i) =>
      b.create('functiongraph', [c.fn], {
        strokeColor: COLORS[i % COLORS.length],
        strokeWidth: 2,
        highlight: false,
      }),
    )
    return () => {
  if (board.current === b) drawn.forEach((d) => b.removeObject(d))
    }
  }, [inputs, defs])

  return <div ref={box} className="jxgbox w-full h-80 bg-white" />
}
import { useState } from 'react'
import { Chart, registerables, type ChartType } from 'chart.js'
import { insertHtml } from './editorDom'

Chart.register(...registerables)

const field = 'rounded bg-slate-900 border border-slate-700 px-2 py-1'
const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#0891b2']

// draws the chart on a hidden canvas and returns it as a picture
function chartImage(type: ChartType, labels: string[], values: number[], title: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 400
  const round = type === 'pie' || type === 'doughnut'
  const chart = new Chart(canvas, {
    type,
    data: { labels, datasets: [{ label: title, data: values, backgroundColor: round ? COLORS : COLORS[0], borderColor: round ? '#fff' : COLORS[0] }] },
    options: { animation: false, responsive: false, devicePixelRatio: 1, plugins: { title: { display: !!title, text: title }, legend: { display: round } } },
  })
  const url = canvas.toDataURL('image/png')
  chart.destroy()
  return url
}

export default function ChartBox({ onDone }: { onDone: () => void }) {
  const [type, setType] = useState<ChartType>('bar')
  const [title, setTitle] = useState('')
  const [labels, setLabels] = useState('A, B, C, D')
  const [values, setValues] = useState('10, 25, 15, 30')
  const [error, setError] = useState('')

  const insert = () => {
    const names = labels.split(',').map((s) => s.trim())
    const numbers = values.split(',').map(Number)
    if (names.length !== numbers.length || numbers.some(Number.isNaN)) {
      return setError('Give one number for each label')
    }
    insertHtml(`<img src="${chartImage(type, names, numbers, title)}" style="width:360px;max-width:100%">`)
    onDone()
  }

  return (
    <div className="flex flex-wrap gap-2 rounded border border-slate-700 p-2">
      <select className={field} value={type} onChange={(e) => setType(e.target.value as ChartType)}>
        <option value="bar">Bar</option>
        <option value="line">Line</option>
        <option value="pie">Pie</option>
        <option value="doughnut">Doughnut</option>
      </select>
      <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
      <input className={field} value={labels} onChange={(e) => setLabels(e.target.value)} placeholder="Labels: A, B, C" />
      <input className={field} value={values} onChange={(e) => setValues(e.target.value)} placeholder="Values: 1, 2, 3" />
      <button onClick={insert} className="rounded bg-blue-600 px-3 py-1">Insert chart</button>
      {error && <span className="text-red-400">{error}</span>}
    </div>
  )
}

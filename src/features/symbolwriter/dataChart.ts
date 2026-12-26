import { Chart, registerables, type ChartConfiguration } from 'chart.js'
import { column, histogram, kmeans, regression, type Table } from './dataStats'

Chart.register(...registerables)

const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#db2777']
const color = (i: number) => COLORS[i % COLORS.length]

export type Options = {
  type: 'scatter' | 'line' | 'bar' | 'pie' | 'histogram'
  x: number
  y: number
  group: number // column used for colours, -1 = none
  fit: boolean
  clusters: number // 0 = off
  bins: number
}

// draws the chart and returns the picture and a short summary
export function drawChart(table: Table, o: Options) {
  const names = table.rows.map((r) => r[o.x])
  const y = column(table, o.y)
  let summary = ''
  let config: ChartConfiguration

  if (o.type === 'scatter') {
    const x = column(table, o.x)
    let groups: string[] = names.map(() => table.headers[o.y])
    if (o.clusters > 1) groups = kmeans(x, y, o.clusters).map((g) => `Cluster ${g + 1}`)
    else if (o.group >= 0) groups = table.rows.map((r) => r[o.group])
    const datasets: object[] = [...new Set(groups)].sort().map((name, i) => ({
      label: name,
      data: x.map((v, n) => ({ x: v, y: y[n] })).filter((_, n) => groups[n] === name),
      backgroundColor: color(i),
      pointRadius: 5,
    }))
    if (o.fit) {
      const { m, c, r } = regression(x, y)
      summary = `y = ${m.toFixed(3)}x ${c < 0 ? '−' : '+'} ${Math.abs(c).toFixed(3)},  r = ${r.toFixed(3)}`
      const ends = [Math.min(...x), Math.max(...x)]
      datasets.push({ label: 'Best fit', type: 'line', data: ends.map((v) => ({ x: v, y: m * v + c })), borderColor: '#0f172a', pointRadius: 0 })
    }
    config = {
      type: 'scatter',
      data: { datasets: datasets as never },
      options: { scales: { x: { title: { display: true, text: table.headers[o.x] } }, y: { title: { display: true, text: table.headers[o.y] } } } },
    }
  } else if (o.type === 'histogram') {
    const h = histogram(y, o.bins)
    config = { type: 'bar', data: { labels: h.labels, datasets: [{ label: `Count of ${table.headers[o.y]}`, data: h.counts, backgroundColor: COLORS[0], barPercentage: 1, categoryPercentage: 0.98 }] } }
  } else {
    const pie = o.type === 'pie'
    config = { type: o.type, data: { labels: names, datasets: [{ label: table.headers[o.y], data: y, backgroundColor: pie ? COLORS : COLORS[0], borderColor: pie ? '#fff' : COLORS[0] }] } }
  }

  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 400
  config.options = { ...config.options, animation: false, responsive: false, devicePixelRatio: 1 }
  const chart = new Chart(canvas, config)
  const image = canvas.toDataURL('image/png')
  chart.destroy()
  return { image, summary }
}
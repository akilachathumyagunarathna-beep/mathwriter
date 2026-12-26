export type Table = { headers: string[]; rows: string[][] }

export const isNumber = (s: string) => s.trim() !== '' && Number.isFinite(Number(s))

// reads text copied from Excel (tabs) or typed with commas
export function parseTable(text: string): Table {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  const rows = lines.map((l) => l.split(l.includes('\t') ? '\t' : ',').map((c) => c.trim()))
  const width = rows[0]?.length ?? 0
  if (rows.some((r) => r.length !== width)) throw new Error('Every row needs the same number of columns')
  const hasHeader = rows.length > 0 && rows[0].some((c) => !isNumber(c))
  const headers = hasHeader ? rows.shift()! : Array.from({ length: width }, (_, i) => `col${i + 1}`)
  if (!rows.length) throw new Error('Add some data rows')
  return { headers, rows }
}

export function column(table: Table, i: number) {
  return table.rows.map((r) => {
    if (!isNumber(r[i])) throw new Error(`"${r[i]}" in ${table.headers[i]} is not a number`)
    return Number(r[i])
  })
}

const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length

// least squares line y = m x + c, and correlation r
export function regression(x: number[], y: number[]) {
  const mx = mean(x)
  const my = mean(y)
  let sxy = 0
  let sxx = 0
  let syy = 0
  x.forEach((v, i) => {
    sxy += (v - mx) * (y[i] - my)
    sxx += (v - mx) ** 2
    syy += (y[i] - my) ** 2
  })
  if (sxx === 0) throw new Error('All x values are the same')
  const m = sxy / sxx
  return { m, c: my - m * mx, r: syy === 0 ? 0 : sxy / Math.sqrt(sxx * syy) }
}

// scales to 0..1 so both columns count equally
const scale = (a: number[]) => {
  const low = Math.min(...a)
  const span = Math.max(...a) - low || 1
  return a.map((v) => (v - low) / span)
}

// k-means clustering: returns the group number of every point
export function kmeans(x: number[], y: number[], k: number) {
  if (k > x.length) throw new Error('More groups than points')
  const points = scale(x).map((v, i) => [v, scale(y)[i]])
  const sorted = [...points].sort((a, b) => a[0] + a[1] - b[0] - b[1])
  let centres = Array.from({ length: k }, (_, i) => sorted[Math.floor(((i + 0.5) * sorted.length) / k)])
  let groups: number[] = []
  const distance = (a: number[], b: number[]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2

  for (let step = 0; step < 100; step++) {
    // 1. every point joins the nearest centre
    const next = points.map((p) => {
      let best = 0
      centres.forEach((c, i) => { if (distance(p, c) < distance(p, centres[best])) best = i })
      return best
    })
    if (next.join() === groups.join()) break
    groups = next
    // 2. every centre moves to the middle of its points
    centres = centres.map((c, i) => {
      const own = points.filter((_, n) => groups[n] === i)
      return own.length ? [mean(own.map((p) => p[0])), mean(own.map((p) => p[1]))] : c
    })
  }
  return groups
}

export function histogram(values: number[], bins: number) {
  const low = Math.min(...values)
  const size = (Math.max(...values) - low) / bins || 1
  const counts = Array<number>(bins).fill(0)
  for (const v of values) counts[Math.min(bins - 1, Math.floor((v - low) / size))]++
  const labels = counts.map((_, i) => `${+(low + i * size).toFixed(2)} – ${+(low + (i + 1) * size).toFixed(2)}`)
  return { labels, counts }
}
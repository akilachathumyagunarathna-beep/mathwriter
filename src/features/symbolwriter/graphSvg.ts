import { math } from '../../lib/math'

const W = 400
const H = 300
const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#7c3aed']

// draws y = f(x) graphs as an SVG picture, sharp when printed
export function graphSvg(functions: string[], x0: number, x1: number, y0: number, y1: number, scope: object = {}) {
  const px = (x: number) => ((x - x0) / (x1 - x0)) * W
  const py = (y: number) => H - ((y - y0) / (y1 - y0)) * H

  // a tidy grid step: 1, 2, 5, 10, 20 ...
  const step = (span: number) => {
    const raw = span / 8
    const base = 10 ** Math.floor(Math.log10(raw))
    return base * ([1, 2, 5].find((m) => m * base >= raw) ?? 10)
  }
  const ticks = (from: number, to: number) => {
    const s = step(to - from)
    const list: number[] = []
    for (let i = Math.ceil(from / s); i * s <= to; i++) list.push(Number((i * s).toFixed(8)))
    return list
  }

  const axisY = Math.min(Math.max(py(0), 0), H - 14)
  const axisX = Math.min(Math.max(px(0), 22), W)
  let body = ''
  for (const x of ticks(x0, x1)) {
    body += `<path d="M${px(x)} 0V${H}" stroke="#e2e8f0"/><text x="${px(x)}" y="${axisY + 12}" text-anchor="middle">${x}</text>`
  }
  for (const y of ticks(y0, y1)) {
    body += `<path d="M0 ${py(y)}H${W}" stroke="#e2e8f0"/>`
    if (y !== 0) body += `<text x="${axisX - 4}" y="${py(y) + 3}" text-anchor="end">${y}</text>`
  }
  body += `<path d="M0 ${py(0)}H${W}M${px(0)} 0V${H}" stroke="#0f172a"/>`

  functions.forEach((text, n) => {
    const code = math.parse(text.replace(/^\s*y\s*=/, '')).compile()
    let path = ''
    let drawing = false
    for (let i = 0; i <= W; i++) {
      const y: unknown = code.evaluate({ ...scope, x: x0 + (i / W) * (x1 - x0) })
      if (typeof y === 'number' && y >= y0 && y <= y1) {
        path += `${drawing ? 'L' : 'M'}${i} ${py(y).toFixed(1)}`
        drawing = true
      } else drawing = false
    }
    body += `<path d="${path}" stroke="${COLORS[n % COLORS.length]}" stroke-width="2"/>`
  })

  return `<svg width="100%" viewBox="0 0 ${W} ${H}" fill="none" font-size="10"><g>${body.replaceAll('<text ', '<text fill="#0f172a" ')}</g></svg>`
}
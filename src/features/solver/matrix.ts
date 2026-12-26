import type { Step } from './solver'

const num = (n: number) => String(Number(n.toPrecision(6)))
const tex = (m: number[][]) => `\\begin{bmatrix}${m.map((r) => r.map(num).join(' & ')).join(' \\\\ ')}\\end{bmatrix}`

// one row per line: "1 2" or "1, 2"
function read(text: string) {
  const m = text.trim().split(/\n|;/).map((l) => l.trim().split(/[\s,]+/).map(Number))
  if (m.some((r) => r.length !== m.length || r.some((v) => !Number.isFinite(v)))) {
    throw new Error('Enter a square matrix, one row per line')
  }
  return m
}

export function determinantSteps(text: string): Step[] {
  const m = read(text)
  const steps: Step[] = [{ text: 'දී ඇති න්‍යාසය', tex: `A = ${tex(m)}` }]
  let sign = 1
  for (let c = 0; c < m.length; c++) {
    const p = m.findIndex((r, i) => i >= c && Math.abs(r[c]) > 1e-10)
    if (p < 0) return [...steps, { text: 'Pivot එකක් නැති නිසා determinant එක ශුන්‍යයි', tex: '\\det A = 0' }]
    if (p !== c) {
      ;[m[c], m[p]] = [m[p], m[c]]
      sign = -sign
      steps.push({ text: 'පේළි මාරු කිරීම: ලකුණ මාරු වේ', tex: `R_${c + 1} \\leftrightarrow R_${p + 1}:\\; ${tex(m)}` })
    }
    for (let i = c + 1; i < m.length; i++) {
      const k = m[i][c] / m[c][c]
      if (k === 0) continue
      m[i] = m[i].map((v, j) => v - k * m[c][j])
      steps.push({ text: 'Pivot එකට යටින් ශුන්‍ය කිරීම', tex: `R_${i + 1} - (${num(k)})R_${c + 1}:\\; ${tex(m)}` })
    }
  }
  const det = m.reduce((p, r, i) => p * r[i], sign)
  const diagonal = m.map((r, i) => `(${num(r[i])})`).join(' \\times ')
  steps.push({ text: 'ත්‍රිකෝණ න්‍යාසය: විකර්ණයේ ගුණිතය', tex: `\\det A = ${sign < 0 ? '-' : ''}${diagonal} = ${num(det)}` })
  return steps
}

export function inverseSteps(text: string): Step[] {
  const a = read(text)
  const n = a.length
  const m = a.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))])
  const both = () =>
    `\\left[\\begin{array}{${'c'.repeat(n)}|${'c'.repeat(n)}}${m.map((r) => r.map(num).join(' & ')).join(' \\\\ ')}\\end{array}\\right]`
  const steps: Step[] = [{ text: '[A | I] ලිවීම', tex: both() }]
  for (let c = 0; c < n; c++) {
    const p = m.findIndex((r, i) => i >= c && Math.abs(r[c]) > 1e-10)
    if (p < 0) throw new Error('This matrix has no inverse (determinant is 0)')
    if (p !== c) {
      ;[m[c], m[p]] = [m[p], m[c]]
      steps.push({ text: 'පේළි හුවමාරුව', tex: `R_${c + 1} \\leftrightarrow R_${p + 1}:\\; ${both()}` })
    }
    const lead = m[c][c]
    if (lead !== 1) {
      m[c] = m[c].map((v) => v / lead)
      steps.push({ text: 'Pivot එක 1 කිරීම', tex: `R_${c + 1} \\div (${num(lead)}):\\; ${both()}` })
    }
    for (let i = 0; i < n; i++) {
      const k = m[i][c]
      if (i === c || Math.abs(k) < 1e-12) continue
      m[i] = m[i].map((v, j) => v - k * m[c][j])
      steps.push({ text: `තීරු ${c + 1} හි ශුන්‍ය කිරීම`, tex: `R_${i + 1} - (${num(k)})R_${c + 1}:\\; ${both()}` })
    }
  }
  steps.push({ text: 'වම් පැත්ත I වූ විට දකුණු පැත්ත inverse එකයි', tex: `A^{-1} = ${tex(m.map((r) => r.slice(n)))}` })
  return steps
}
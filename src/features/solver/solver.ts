import type { MathNode } from 'mathjs'
import { math } from '../../lib/math'

export type Step = { text: string; tex: string }

const num = (n: number) => String(Number(n.toPrecision(6)))
const signed = (n: number) => (n < 0 ? `- ${num(-n)}` : `+ ${num(n)}`)
const close = (a: number, b: number) => Math.abs(a - b) <= 1e-8 * Math.max(1, Math.abs(a), Math.abs(b))

// turns "left = right" into a function: left - right
function parseEquation(line: string) {
  const parts = line.split('=')
  if (parts.length !== 2) throw new Error(`Write one "=" in: ${line}`)
  const node = math.parse(`(${parts[0]}) - (${parts[1]})`)
  const names = node
    .filter((n, path) => n.type === 'SymbolNode' && path !== 'fn')
    .map((n) => (n as unknown as { name: string }).name)
    .filter((name) => !(name in math))
  const code = node.compile()
  const value = (scope: Record<string, number>) => {
    const y: unknown = code.evaluate({ ...scope })
    if (typeof y !== 'number' || !Number.isFinite(y)) throw new Error('This equation type is not supported yet')
    return y
  }
  return { names, value, tex: `${math.parse(parts[0]).toTex()} = ${math.parse(parts[1]).toTex()}` }
}

// one unknown: linear or quadratic
function polynomial(line: string): Step[] {
  const { names, value, tex } = parseEquation(line)
  const unknowns = [...new Set(names)]
  if (unknowns.length !== 1) throw new Error('One equation needs exactly one unknown')
  const x = unknowns[0]
  const f = (v: number) => value({ [x]: v })

  const c = f(0)
  const a = (f(1) + f(-1)) / 2 - c
  const b = (f(1) - f(-1)) / 2
  if (![2, -3, 5.5].every((v) => close(f(v), a * v * v + b * v + c))) {
    throw new Error('Only linear and quadratic equations so far')
  }
  const steps: Step[] = [{ text: 'දී ඇති සමීකරණය (given)', tex }]

  if (close(a, 0)) {
    if (close(b, 0)) throw new Error('No single solution')
    steps.push(
      { text: 'සියල්ල වම් පැත්තට (standard form)', tex: `${num(b)}${x} ${signed(c)} = 0` },
      { text: 'නියතය දකුණු පැත්තට', tex: `${num(b)}${x} = ${num(-c)}` },
      { text: 'සංගුණකයෙන් බෙදීම', tex: `${x} = \\frac{${num(-c)}}{${num(b)}} = ${num(-c / b)}` },
    )
    return steps
  }

  const d = b * b - 4 * a * c
  steps.push(
    { text: 'Standard form: ax² + bx + c = 0', tex: `${num(a)}${x}^2 ${signed(b)}${x} ${signed(c)} = 0` },
    { text: 'සංගුණක හඳුනාගැනීම', tex: `a = ${num(a)},\\; b = ${num(b)},\\; c = ${num(c)}` },
    { text: 'විවේචකය (discriminant)', tex: `\\Delta = b^2 - 4ac = (${num(b)})^2 - 4(${num(a)})(${num(c)}) = ${num(d)}` },
    { text: 'වර්ගජ සූත්‍රය', tex: `${x} = \\frac{-b \\pm \\sqrt{\\Delta}}{2a} = \\frac{${num(-b)} \\pm \\sqrt{${num(d)}}}{${num(2 * a)}}` },
  )
  if (d < 0) {
    const re = -b / (2 * a)
    const im = Math.sqrt(-d) / Math.abs(2 * a)
    steps.push({ text: 'Δ < 0 නිසා මූල සංකීර්ණයි (complex roots)', tex: `${x} = ${num(re)} \\pm ${num(im)}i` })
  } else {
    const r1 = (-b + Math.sqrt(d)) / (2 * a)
    const r2 = (-b - Math.sqrt(d)) / (2 * a)
    steps.push({ text: d === 0 ? 'Δ = 0: සමාන මූල' : 'Δ > 0: තාත්වික මූල දෙකක්', tex: `${x}_1 = ${num(r1)},\\quad ${x}_2 = ${num(r2)}` })
  }
  return steps
}

// several linear equations: Gauss-Jordan elimination
function system(lines: string[]): Step[] {
  const equations = lines.map(parseEquation)
  const names = [...new Set(equations.flatMap((e) => e.names))].sort()
  const n = names.length
  if (n !== lines.length) throw new Error(`${n} unknowns need ${n} equations`)

  const at = (values: number[]) => Object.fromEntries(names.map((name, i) => [name, values[i]]))
  const rows = equations.map((e) => {
    const k = e.value(at(names.map(() => 0)))
    const coefficients = names.map((_, i) => e.value(at(names.map((_, j) => (i === j ? 1 : 0)))) - k)
    const test = names.map((_, i) => i * 1.7 + 2.3)
    if (!close(e.value(at(test)), coefficients.reduce((s, m, i) => s + m * test[i], k))) {
      throw new Error('Simultaneous equations must be linear')
    }
    return [...coefficients, -k]
  })

  const matrix = () =>
    `\\left[\\begin{array}{${'c'.repeat(n)}|c}${rows.map((r) => r.map(num).join(' & ')).join(' \\\\ ')}\\end{array}\\right]`
  const steps: Step[] = [
    { text: 'දී ඇති සමීකරණ (given)', tex: `\\begin{cases}${equations.map((e) => e.tex).join(' \\\\ ')}\\end{cases}` },
    { text: `Augmented matrix (${names.join(', ')} අනුපිළිවෙළට)`, tex: matrix() },
  ]

  for (let col = 0; col < n; col++) {
    let pivot = col
    for (let i = col + 1; i < n; i++) if (Math.abs(rows[i][col]) > Math.abs(rows[pivot][col])) pivot = i
    if (Math.abs(rows[pivot][col]) < 1e-10) throw new Error('No unique solution')
    if (pivot !== col) {
      ;[rows[col], rows[pivot]] = [rows[pivot], rows[col]]
      steps.push({ text: 'පේළි හුවමාරුව', tex: `R_${col + 1} \\leftrightarrow R_${pivot + 1}:\\; ${matrix()}` })
    }
    const lead = rows[col][col]
    if (lead !== 1) {
      rows[col] = rows[col].map((v) => v / lead)
      steps.push({ text: 'Pivot එක 1 කිරීම', tex: `R_${col + 1} \\div (${num(lead)}):\\; ${matrix()}` })
    }
    for (let i = 0; i < n; i++) {
      const m = rows[i][col]
      if (i === col || Math.abs(m) < 1e-12) continue
      rows[i] = rows[i].map((v, j) => v - m * rows[col][j])
      steps.push({ text: `R${i + 1} එකෙන් ${names[col]} ඉවත් කිරීම`, tex: `R_${i + 1} - (${num(m)})R_${col + 1}:\\; ${matrix()}` })
    }
  }
  steps.push({ text: 'පිළිතුර', tex: names.map((name, i) => `${name} = ${num(rows[i][n])}`).join(',\\quad ') })
  return steps
}

export function solveEquations(text: string): Step[] {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  if (!lines.length) return []
  return lines.length === 1 ? polynomial(lines[0]) : system(lines)
}

// which differentiation rule applies to this part
function rule(node: MathNode, x: string): [string, string] | null {
  const uses = (n: MathNode) => n.filter((c) => 'name' in c && c.name === x).length > 0
  if (!uses(node)) return null
  if (node.type === 'OperatorNode') {
    const { op, args } = node as unknown as { op: string; args: MathNode[] }
    if (op === '+' || op === '-') return ['Sum rule: පද වෙන වෙනම', "(u \\pm v)' = u' \\pm v'"]
    if (op === '*' && args.every(uses)) return ['Product rule', "(uv)' = u'v + uv'"]
    if (op === '*') return ['නියත ගුණකය', "(ku)' = ku'"]
    if (op === '/' && uses(args[1])) return ['Quotient rule', "\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}"]
    if (op === '^' && !uses(args[1])) return ['Power rule (chain)', "(u^n)' = n u^{n-1} u'"]
    if (op === '^') return ['Exponential rule', "(a^u)' = a^u \\ln a \\cdot u'"]
  }
  if (node.type === 'FunctionNode') return ['Chain rule', "f(u)' = f'(u) \\cdot u'"]
  return null
}

export function derivativeSteps(expression: string, x = 'x'): Step[] {
  const root = math.parse(expression)
  const steps: Step[] = []
  const d = (node: MathNode) => math.derivative(node, x).toTex()
  const walk = (node: MathNode) => {
    if (node.type === 'ParenthesisNode') return walk((node as unknown as { content: MathNode }).content)
    const found = rule(node, x)
    if (!found) return
    // inner parts first, so every step uses results already shown
    node.forEach((child, path) => {
      if (path !== 'fn') walk(child)
    })
    steps.push({ text: found[0], tex: `${found[1]} \\;\\Rightarrow\\; \\frac{d}{d${x}}\\left(${node.toTex()}\\right) = ${d(node)}` })
  }
  walk(root)
  steps.push({ text: 'පිළිතුර', tex: `\\frac{d}{d${x}}\\left(${root.toTex()}\\right) = ${d(root)}` })
  return steps
}
import type { MathNode } from 'mathjs'
import { math } from '../../lib/math'
import type { Step } from './solver'

type Node = MathNode & { op?: string; args?: MathNode[]; content?: MathNode; fn?: { name: string }; name?: string }

const NOT_YET = 'No step-by-step rule for this integral yet'
const num = (n: number) => String(Number(n.toPrecision(10)))
const hasX = (n: MathNode) => n.filter((c) => 'name' in c && c.name === 'x').length > 0
const show = (s: string | MathNode) => (typeof s === 'string' ? math.parse(s) : s).toTex()
const strip = (n: Node): Node => (n.type === 'ParenthesisNode' ? strip(n.content as Node) : n)
const at = (n: MathNode, x: number): unknown => n.compile().evaluate({ x })
const SAMPLES = [0.3, 0.7, 1.9, 2.6]

// the slope "a" when u = ax + b, otherwise null
function slope(u: MathNode) {
  const d = math.derivative(u, 'x')
  return hasX(d) ? null : Number(d.compile().evaluate({}))
}

// x or x^n (n = 1, 2, 3...), otherwise 0
function power(n: Node) {
  const node = strip(n)
  if (node.type === 'SymbolNode' && node.name === 'x') return 1
  const [base, exp] = (node.op === '^' ? node.args! : []) as Node[]
  if (base && strip(base).name === 'x' && !hasX(exp)) {
    const p = Number(at(exp, 0))
    if (Number.isInteger(p) && p > 0 && p <= 5) return p
  }
  return 0
}

// integral of f(u) with respect to u, for the outer function of a node
function outer(node: Node): { u: MathNode; F: (u: string) => string; rule: string } | null {
  if (node.type === 'FunctionNode') {
    const u = node.args![0]
    const table: Record<string, [(u: string) => string, string]> = {
      sin: [(v) => `-cos(${v})`, '\\int \\sin u\\,du = -\\cos u'],
      cos: [(v) => `sin(${v})`, '\\int \\cos u\\,du = \\sin u'],
      exp: [(v) => `exp(${v})`, '\\int e^u\\,du = e^u'],
      sqrt: [(v) => `(2/3) * (${v})^(3/2)`, '\\int \\sqrt{u}\\,du = \\tfrac23 u^{3/2}'],
    }
    const found = table[node.fn!.name]
    return found ? { u, F: found[0], rule: found[1] } : null
  }
  if (node.op !== '^') return null
  const [base, exp] = node.args!
  if (hasX(base) && !hasX(exp)) {
    const p = Number(at(exp, 0))
    if (p === -1) return { u: base, F: (v) => `log(abs(${v}))`, rule: '\\int \\frac{du}{u} = \\ln|u|' }
    return { u: base, F: (v) => `(${v})^(${num(p + 1)}) / (${num(p + 1)})`, rule: '\\int u^n du = \\frac{u^{n+1}}{n+1}' }
  }
  if (!hasX(base) && hasX(exp)) {
    const b = base.toString()
    return { u: exp, F: (v) => (b === 'e' ? `e^(${v})` : `(${b})^(${v}) / log(${b})`), rule: '\\int a^u du = \\frac{a^u}{\\ln a}' }
  }
  return null
}

function integrate(input: MathNode, steps: Step[]): string {
  const node = strip(input as Node)
  const done = (F: string, text: string, rule: string) => {
    steps.push({ text, tex: `${rule} \\quad\\Rightarrow\\quad \\int ${show(node)}\\,dx = ${show(F)}` })
    return F
  }
  if (!hasX(node)) return done(`(${node}) * x`, 'නියතයක්', '\\int k\\,dx = kx')
  if (node.type === 'SymbolNode') return done('x^2 / 2', 'Power rule', '\\int x\\,dx = \\frac{x^2}{2}')

  const { op, args = [] } = node
  if (op === '-' && args.length === 1) return `-(${integrate(args[0], steps)})`
  if (op === '+' || op === '-') {
    const F = `${integrate(args[0], steps)} ${op} (${integrate(args[1], steps)})`
    return done(F, 'පද වෙන වෙනම (sum rule)', '\\int (u \\pm v) = \\int u \\pm \\int v')
  }
  if (op === '*') {
    const [a, b] = args as Node[]
    for (const [k, f] of [[a, b], [b, a]]) {
      if (!hasX(k)) return done(`(${k}) * (${integrate(f, steps)})`, 'නියතය පිටතට', '\\int kf = k\\int f')
    }
    // substitution: f(u) * k * du/dx
    for (const [f, rest] of [[strip(a), b], [strip(b), a]] as [Node, Node][]) {
      const o = outer(f)
      if (!o || slope(o.u) !== null) continue
      const du = math.derivative(o.u, 'x')
      const ratios = SAMPLES.map((x) => Number(at(rest, x)) / Number(at(du, x)))
      if (ratios.every((r) => Math.abs(r - ratios[0]) < 1e-9)) {
        return done(`${num(ratios[0])} * ${o.F(`(${o.u})`)}`, `Substitution: u = ${o.u}`, o.rule)
      }
    }
    // by parts: x^n times sin, cos or e^(ax+b), or times ln x
    for (const [p, g] of [[a, b], [b, a]]) {
      const n = power(p)
      if (!n) continue
      const inner = strip(g)
      if (inner.fn?.name === 'log' && strip(inner.args![0] as Node).name === 'x' && inner.args!.length === 1) {
        const F = `x^${n + 1} / ${n + 1} * log(x) - x^${n + 1} / ${(n + 1) ** 2}`
        return done(F, 'Integration by parts (u = ln x)', '\\int u\\,dv = uv - \\int v\\,du')
      }
      const o = outer(inner)
      if (!o || !slope(o.u) || inner.fn?.name === 'sqrt' || (inner.op === '^' && hasX(args[0]) && hasX((inner.args as MathNode[])[0]))) continue
      const v = integrate(inner, steps)
      // lower the power of x by one: n * integral of x^(n-1) * v
      const vNode = math.simplify(v)
      const rest = n === 1 ? integrate(vNode, steps) : integrate(math.parse(`x^${n - 1} * (${vNode})`), steps)
      return done(`x^${n} * (${v}) - ${n} * (${rest})`, `Integration by parts (u = x^${n})`, '\\int u\\,dv = uv - \\int v\\,du')
    }
    // a constant hidden inside, e.g. x * (-cos(2x) / 2)
    for (const [p, q] of [[a, b], [b, a]]) {
      const inner = strip(q)
      if (inner.op === '/' && !hasX(inner.args![1])) {
        return done(`(${integrate(math.parse(`(${p}) * (${inner.args![0]})`), steps)}) / (${inner.args![1]})`, 'නියතය පිටතට', '\\int \\frac{f}{k} = \\frac1k\\int f')
      }
      if (inner.op === '*' && !hasX(inner.args![0])) {
        return done(`(${inner.args![0]}) * (${integrate(math.parse(`(${p}) * (${inner.args![1]})`), steps)})`, 'නියතය පිටතට', '\\int kf = k\\int f')
      }
      if (inner.op === '-' && inner.args!.length === 1) {
        return done(`-(${integrate(math.parse(`(${p}) * (${inner.args![0]})`), steps)})`, 'ලකුණ පිටතට', '\\int -f = -\\int f')
      }
    }
  }
  if (op === '/') {
    const [top, bottom] = args
    if (!hasX(bottom)) return done(`(${integrate(top, steps)}) / (${bottom})`, 'නියතයෙන් බෙදීම', '\\int \\frac{f}{k} = \\frac1k\\int f')
    if (!hasX(top)) {
      const a = slope(strip(bottom as Node))
      if (a) return done(`(${top}) * log(abs(${bottom})) / (${num(a)})`, `u = ${bottom}`, '\\int \\frac{du}{u} = \\ln|u|')
    }
    // 1 / u^n is the same as u^(-n)
    const low = strip(bottom as Node)
    const flipped =
      low.op === '^' && !hasX(low.args![1]) ? `(${low.args![0]})^(-(${low.args![1]}))` : `(${bottom})^(-1)`
    return integrate(math.parse(`(${top}) * ${flipped}`), steps)
  }
  if (node.fn?.name === 'log' && args.length === 1 && strip(args[0] as Node).name === 'x') {
    return done('x * log(x) - x', 'By parts', '\\int \\ln x\\,dx = x\\ln x - x')
  }
  const o = outer(node)
  if (o) {
    const u = strip(o.u as Node)
    const a = slope(u)
    if (a) {
      const F = a === 1 ? o.F(`${u}`) : `${o.F(`${u}`)} / (${num(a)})`
      return done(F, u.name === 'x' ? 'මූලික නීතිය' : `Substitution: u = ${u}`, o.rule)
    }
  }
  throw new Error(NOT_YET)
}

// "x^2" or "x^2, 0, 1" for a definite integral
export function integralSteps(text: string): Step[] {
  const [expression, from, to] = text.split(',').map((s) => s.trim())
  const f = math.parse(expression)
  const steps: Step[] = [{ text: 'සොයන්න ඕනි අනුකලනය', tex: `\\int ${from !== undefined && to !== undefined ? `_{${show(from)}}^{${show(to)}} ` : ''}${f.toTex()}\\,dx` }]
  const F = integrate(f, steps)

  // check the answer: its derivative must give the question back
  const d = math.derivative(F, 'x')
  let checked = 0
  for (const x of SAMPLES) {
    const want = at(f, x)
    const got = at(d, x)
    if (typeof want !== 'number' || typeof got !== 'number' || !Number.isFinite(want)) continue
    if (!(Math.abs(want - got) <= 1e-7 * Math.max(1, Math.abs(want)))) throw new Error(NOT_YET)
    checked++
  }
  if (!checked) throw new Error(NOT_YET)

  if (from === undefined || to === undefined) {
    steps.push({ text: 'පිළිතුර (differentiate කර පරීක්ෂා කළා ✓)', tex: `${show(math.simplify(F))} + C` })
    return steps
  }
  const [low, high] = [from, to].map((v) => Number(math.evaluate(v)))
  const top = Number(at(math.parse(F), high))
  const bottom = Number(at(math.parse(F), low))
  if (!Number.isFinite(top - bottom)) throw new Error('The function is not defined at a limit')
  steps.push({ text: 'සීමා ආදේශ කිරීම: F(b) − F(a)', tex: `F(${num(high)}) - F(${num(low)}) = ${num(top)} - (${num(bottom)}) = ${num(top - bottom)}` })
  return steps
}
import { all, create, type MathNode } from 'mathjs'
import nerdamer from 'nerdamer'

export const math = create(all)

// keep the originals before replacing std and var
const baseStd = math.std as unknown as (a: unknown, mode: string) => unknown
const baseVar = math.variance as unknown as (a: unknown, mode: string) => unknown

const toList = (m: unknown): number[][] =>
  math.matrix(m as number[][]).toArray() as number[][]

function rank(m: unknown) {
  const a = toList(m).map((row) => [...row])
  let r = 0
  for (let c = 0; c < a[0].length && r < a.length; c++) {
    let p = r
    for (let i = r + 1; i < a.length; i++) if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i
    if (Math.abs(a[p][c]) < 1e-10) continue
    ;[a[r], a[p]] = [a[p], a[r]]
    for (let i = r + 1; i < a.length; i++) {
      const k = a[i][c] / a[r][c]
      for (let j = c; j < a[0].length; j++) a[i][j] -= k * a[r][j]
    }
    r++
  }
  return r
}

// symbolic functions receive the expression itself, not its value
type Raw = ((args: MathNode[]) => string) & { rawArgs?: boolean }
function symbolic(run: (parts: string[]) => unknown): Raw {
  const fn: Raw = (args) =>
    String(run(args.map((a) => ('value' in a ? String(a.value) : a.toString()))))
  fn.rawArgs = true
  return fn
}

const call = (name: string, parts: string[]) => nerdamer(`${name}(${parts.join(',')})`).toString()

// text of an argument, e.g. ff or 1f
const digits = (parts: string[]) => parts[0].replace(/[\s"*]/g, '')

function fromBase(base: number) {
  return symbolic((parts) => {
    const text = digits(parts).toLowerCase()
    const allowed = '0123456789abcdef'.slice(0, base)
    if (![...text].every((ch) => allowed.includes(ch))) throw new Error(`Not a base ${base} number`)
    return parseInt(text, base)
  })
}

// sigma(i^2, i, 1, 10) adds i^2 for i = 1..10
type Scope = Map<string, unknown>
function sigma([f, v, from, to]: MathNode[], _math: unknown, scope: Scope) {
  const name = v.toString()
  const start = Number(from.compile().evaluate(scope))
  const end = Number(to.compile().evaluate(scope))
  if (end - start > 100000) throw new Error('Too many terms')
  let total: unknown = 0
  for (let k = start; k <= end; k++) {
    const term = f.transform((n) =>
      'name' in n && n.name === name ? new math.ConstantNode(k) : n,
    )
    total = math.add(total as number, term.compile().evaluate(scope))
  }
  return total
}
sigma.rawArgs = true


export const SYMBOLIC = ['diff', 'diff2', 'integrate', 'solve', 'factor', 'expand', 'limit']

math.import(
  {
    // constants
    Pi: Math.PI,
    Gr: (1 + Math.sqrt(5)) / 2,
    inf: Infinity,

    // trigonometry and logs
    cosec: (x: number) => math.csc(x),
    ln: (x: number) => math.log(x),
    antilog: (x: number) => 10 ** x,
    degtorad: (d: number) => (d * Math.PI) / 180,
    radtodeg: (r: number) => (r * 180) / Math.PI,

    // statistics (population values)
    std: (a: unknown) => baseStd(a, 'uncorrected'),
    var: (a: unknown) => baseVar(a, 'uncorrected'),
    rng: (a: unknown) => Number(math.max(a as number[])) - Number(math.min(a as number[])),

    // matrices
    rank,
    eigen: (m: unknown) => math.eigs(toList(m), { eigenvectors: false }).values,

    // calculus and algebra
    diff: symbolic(([f, v = 'x']) => math.derivative(f, v).toString()),
    diff2: symbolic(([f, v = 'x']) => math.derivative(math.derivative(f, v), v).toString()),
    integrate: symbolic((p) => {
      if (p.length === 4) {
        const area = nerdamer(`defint(${p[0]},${p[1]},${p[2]},${p[3]})`)
          .evaluate()
          .text('decimals' as never)
        return Number(Number(area).toFixed(10))
      }
      return `${call('integrate', p)} + C`
    }),
    solve: symbolic((p) => call('solve', p)),
    factor: symbolic((p) => call('factor', p)),
    expand: symbolic((p) => call('expand', p)),
    limit: symbolic((p) => call('limit', p.map((a) => a.replace(/\binf\b/g, 'Infinity')))),

    sigma,

    // number bases
    bin: fromBase(2),
    oct: fromBase(8),
    hex: fromBase(16),
    dec: (n: number) => n.toString(2),
    tooct: (n: number) => n.toString(8),
    tohex: (n: number) => n.toString(16),
  },
  { override: true },
)
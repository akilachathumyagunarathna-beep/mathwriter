import { math } from './math'
import { useSettings } from './settings'
import { degreeFunctions } from './angle'


export type Result = { answer: string; status: string }

type Scope = Record<string, unknown>

const format = (value: unknown) =>
  math.format(value, { precision: useSettings.getState().digits })

// name = ... or f(x) = ...
const ASSIGNMENT = /^\s*[A-Za-z_]\w*\s*(\([^)]*\))?\s*=(?!=)/
// left = right
const EQUATION = /^[^<>!=]+=[^=]+$/

function solveLinear(input: string, scope: Scope): Result {
  const [left, right] = input.split('=')
  const node = math.parse(`(${left}) - (${right})`)

  const names = [
    ...new Set(
      node
        .filter((n, path) => n.type === 'SymbolNode' && path !== 'fn')
        .map((n) => (n as unknown as { name: string }).name)
        .filter((name) => !(name in math)), // skip pi, e
    ),
  ]
  let unknowns = names.filter((name) => !(name in scope))
  if (unknowns.length === 0) unknowns = names
  if (unknowns.length !== 1) throw new Error('Need exactly one unknown')

  const name = unknowns[0]
  const code = node.compile()
  const f = (v: number) => {
    const y = code.evaluate({ ...scope, [name]: v })
    if (typeof y !== 'number') throw new Error('Numbers only')
    return y
  }

  // a straight line: f(v) = a*v + b
  const b = f(0)
  const a = f(1) - b
  const isLine = [2, -3.7, 7.31].every(
    (v) => Math.abs(f(v) - (a * v + b)) <= 1e-9 * Math.max(1, Math.abs(a * v), Math.abs(b)),
  )
  if (!isLine) throw new Error('Linear equations only')
  if (a === 0) throw new Error('No single solution')

  const value = -b / a
  scope[name] = value
  return { answer: `${name} = ${format(value)}`, status: 'solved' }
}

export function evaluateRows(inputs: string[], scope: Scope = {}): Result[] {
  
  if (useSettings.getState().angle === 'DEG') Object.assign(scope, degreeFunctions())
  return inputs.map((input) => {
    if (!input.trim()) return { answer: '', status: '' }
    try {
      if (EQUATION.test(input) && !ASSIGNMENT.test(input)) {
        return solveLinear(input, scope)
      }
      const node = math.parse(input)
      const value = node.compile().evaluate(scope)
      const saved = node.type.includes('Assignment')
      const answer =
        typeof value === 'function' ? input : typeof value === 'string' ? value : format(value)
      return { answer, status: saved ? 'saved' : 'ok' }
    } catch (e) {
      const message = (e as Error).message
      if (message === 'Undefined symbol x') return { answer: '', status: 'graph' }
      return { answer: message, status: 'error' }
    }
  })
}

export function savedScope(defs: { code: string }[]) {
  const scope: Scope = {}
  evaluateRows(defs.map((d) => d.code), scope)
  return scope
}
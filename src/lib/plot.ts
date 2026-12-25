import { math, SYMBOLIC } from './math'
import { evaluateRows, savedScope } from './evaluate'


export type Curve = { label: string; color: string; fn: (x: number) => number }
const COLORS = ['#7c3aed', '#059669', '#dc2626', '#2563eb', '#d97706']

export function getCurves(inputs: string[], defs: { code: string }[]): Curve[] {
  const scope = savedScope(defs) // කලින් තිබ්බ {} වෙනුවට
  evaluateRows(inputs, scope) // collect variables and functions

  const found = inputs.flatMap((input) => {
    // accept "f(x) = ...", "y = ..." or a plain expression
    const match = input.match(/^\s*(?:y|[A-Za-z_]\w*\s*\(\s*x\s*\))\s*=(.+)$/)
    if (!match && input.includes('=')) return []
    try {
      const node = math.parse(match ? match[1] : input)
      const usesX = node.filter((n) => 'name' in n && n.name === 'x').length > 0
      const symbolic = node.filter((n) => 'fn' in n && SYMBOLIC.includes(String(n.fn))).length > 0
      if (!usesX || symbolic) return []
      const code = node.compile()
      const fn = (x: number) => {
        try {
          const y = code.evaluate({ ...scope, x })
          return typeof y === 'number' ? y : NaN
        } catch {
          return NaN
        }
      }
      return [{ label: input, fn }]
    } catch {
      return [] // still typing
    }
  })
  return found.map((c, i) => ({ ...c, color: COLORS[i % COLORS.length] }))
}
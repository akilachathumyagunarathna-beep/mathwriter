import type { MathNode } from 'mathjs'
import { math } from './math'

type Options = { implicit: 'hide'; handler: (node: MathNode, options: object) => string | undefined }

// draws our functions as real maths; "undefined" keeps the normal drawing
function handler(node: MathNode, options: object): string | undefined {
  if (node.type === 'SymbolNode') {
    const { name } = node as unknown as { name: string }
    return name === 'inf' || name === 'Infinity' ? '\\infty' : undefined
  }
  if (node.type !== 'FunctionNode') return undefined

  const { fn, args } = node as unknown as { fn: { name: string }; args: MathNode[] }
  const [f, v, a, b] = args.map((arg) => arg.toTex(options))
  const x = v ?? 'x'

  switch (fn.name) {
    case 'diff':
      return `\\frac{d}{d${x}}\\left(${f}\\right)`
    case 'diff2':
      return `\\frac{d^2}{d${x}^2}\\left(${f}\\right)`
    case 'integrate':
      return b ? `\\int_{${a}}^{${b}} ${f}\\,d${x}` : `\\int ${f}\\,d${x}`
    case 'limit':
      return `\\lim_{${x} \\to ${a}} ${f}`
    case 'sigma':
      return `\\sum_{${x}=${a}}^{${b}} ${f}`
    case 'sum': {
      if (args.length !== 1 || args[0].type !== 'RangeNode') return undefined
      const range = args[0] as unknown as { start: MathNode; end: MathNode; step: MathNode | null }
      if (range.step) return undefined
      return `\\sum_{i=${range.start.toTex(options)}}^{${range.end.toTex(options)}} i`
    }
    default:
      return undefined
  }
}

export function toTex(input: string): string {
  if (!input.trim()) return ''
  try {
    const options: Options = { implicit: 'hide', handler }
    // "2x = 12.5" -> convert each side separately
    const parts = /^[^<>!=]+=[^=]+$/.test(input) ? input.split('=') : [input]
    return parts.map((p) => math.parse(p).toTex(options)).join(' = ')
  } catch {
    return '' // still typing
  }
}
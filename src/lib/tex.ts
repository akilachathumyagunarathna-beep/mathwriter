import { all, create } from 'mathjs'

const math = create(all)

export function toTex(input: string): string {
  if (!input.trim()) return ''
  try {
    // "2x = 12.5" -> convert each side separately
    const parts = /^[^<>!=]+=[^=]+$/.test(input) ? input.split('=') : [input]
    return parts
      .map((p) => math.parse(p).toTex({ implicit: 'hide' }))
      .join(' = ')
  } catch {
    return '' // still typing
  }
}
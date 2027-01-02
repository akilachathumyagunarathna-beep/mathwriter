// [name, example arguments, short help]
const WORDS: [string, string, string][] = [
  ['sqrt', 'x', 'square root'], ['cbrt', 'x', 'cube root'], ['abs', 'x', 'absolute value'], ['round', 'x, 2', 'round'],
  ['sin', 'x', 'sine'], ['cos', 'x', 'cosine'], ['tan', 'x', 'tangent'], ['asin', 'x', 'inverse sine'], ['acos', 'x', 'inverse cosine'], ['atan', 'x', 'inverse tangent'],
  ['ln', 'x', 'natural log'], ['log10', 'x', 'base 10 log'], ['exp', 'x', 'e to the power'],
  ['sum', '1:10', 'add a range'], ['sigma', 'i^2, i, 1, 10', 'sum of an expression'],
  ['max', 'a, b', 'largest'], ['min', 'a, b', 'smallest'], ['mean', '[1,2,3]', 'average'], ['median', '[1,2,3]', 'middle value'], ['std', '[1,2,3]', 'standard deviation'],
  ['det', '[[1,2],[3,4]]', 'determinant'], ['inv', '[[1,2],[3,4]]', 'inverse'], ['transpose', '[[1,2],[3,4]]', 'transpose'], ['eigen', '[[1,2],[3,4]]', 'eigenvalues'],
  ['diff', 'x^2, x', 'derivative'], ['integrate', 'x^2, x', 'integral'], ['limit', 'sin(x)/x, x, 0', 'limit'],
  ['solve', 'x^2-4, x', 'solve = 0'], ['factor', 'x^2-4', 'factorise'], ['expand', '(x+1)^2', 'expand'],
  ['bin', '1010', 'binary to decimal'], ['dec', '42', 'decimal to binary'], ['hex', 'ff', 'hex to decimal'], ['tohex', '255', 'decimal to hex'],
  ['pi', '', 'constant'], ['phi', '', 'golden ratio'],
]

export type Suggestion = {
  rest: string // the text still to be typed
  help: string
  args?: [number, number] // part of "rest" to select after accepting
}

// what probably comes next, after the text before the cursor
export function suggest(text: string, rows: string[], defs: { code: string; note: string }[]): Suggestion | null {
  if (text.trim().length < 2) return null

  // 1. a whole line typed before
  const line = [...defs.map((d) => d.code), ...rows].find((r) => r !== text && r.startsWith(text))
  if (line) return { rest: line.slice(text.length), help: 'used before' }

  // 2. the name of a function or constant
  const word = text.match(/[A-Za-z_]\w*$/)?.[0]
  if (!word) return null
  const own = defs.flatMap((d): [string, string, string][] => {
    const m = d.code.match(/^\s*([A-Za-z_]\w*)\s*(?:\(([^)]*)\))?\s*=/)
    return m ? [[m[1], m[2] ?? '', d.note || 'yours']] : []
  })
  const found = [...own, ...WORDS].find(([name]) => name.startsWith(word) && (name !== word || word.length > 2))
  if (!found) return null
  const [name, args, help] = found
  const tail = name.slice(word.length)
  if (!args) return tail ? { rest: tail, help } : null
  return { rest: `${tail}(${args})`, help, args: [tail.length + 1, tail.length + 1 + args.length] }
}
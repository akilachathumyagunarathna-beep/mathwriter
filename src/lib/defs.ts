import { all, create } from 'mathjs'
import { savedScope } from './evaluate'
import type { Def } from './store'

const math = create(all)

// returns the new list, or throws if "code" cannot be saved
export function addDef(defs: Def[], code: string, note = ''): Def[] {
  const getId = (text: string) =>
    text.match(/^\s*([A-Za-z_]\w*)\s*(\([\w\s,]+\))?\s*=(?!=)/)?.[1]

  const id = getId(code)
  if (!id) throw new Error('Name: a or bmi(w,h)')
  if (id === 'x' || id === 'y') throw new Error('x, y are for the graph')
  if (id in math) throw new Error(`"${id}" is already used by maths`)

  const at = defs.findIndex((d) => getId(d.code) === id)
  const others = defs.filter((_, i) => i !== at)
  math.parse(code).compile().evaluate(savedScope(others))

  const def = { code: code.trim(), note: note || defs[at]?.note || '' }
  return at < 0 ? [...defs, def] : defs.map((d, i) => (i === at ? def : d))
}
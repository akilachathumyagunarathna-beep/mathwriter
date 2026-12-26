import { describe, expect, it } from 'vitest'
import { FORMULAS } from '../src/features/engineering/formulas'
import { MECHATRONICS } from '../src/features/engineering/mechatronics'

const all = [...FORMULAS, ...MECHATRONICS]

// first result of a formula using its example values
function first(title: string, change: Record<string, number> = {}) {
  const formula = all.find((f) => f.title === title)!
  const values = Object.fromEntries(formula.fields.map((f) => [f.key, f.value]))
  return formula.solve({ ...values, ...change })[0].value
}

describe('engineering formulas', () => {
  // expected values were worked out from the textbook formulas
  it.each([
    ["Ohm's law", 5],
    ['Motor / load current (3-phase)', 101.49],
    ['Cable voltage drop (3-phase)', 4.046],
    ['Power factor correction', 55.32],
    ['Transformer current and fault level', 1443.4],
    ['Motor torque', 9.947],
    ['2-link arm: angles', 2.477],
  ])('%s', (title, expected) => {
    expect(first(title)).toBeCloseTo(expected, 1)
  })

  it('rejects impossible inputs', () => {
    expect(() => first('4-20 mA scaling (PLC)', { I: 2 })).toThrow()
    expect(() => first('2-link arm: angles', { x: 999 })).toThrow()
  })
})
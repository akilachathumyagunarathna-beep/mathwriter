import { describe, expect, it } from 'vitest'
import { evaluateRows } from '../src/lib/evaluate'

// the answer of the last row
const answer = (...rows: string[]) => evaluateRows(rows).at(-1)!.answer

describe('calculator', () => {
  it.each([
    ['1+2*3', '7'],
    ['sqrt(144)', '12'],
    ['sum(1:10)', '55'],
    ['sigma(i^2, i, 1, 10)', '385'],
    ['det([[1,2],[3,4]])', '-2'],
    ['rank([[1,2],[3,4]])', '2'],
    ['std([1,2,3,4,5])', '1.414213562'],
    ['hex(ff)', '255'],
    ['bin(101010)', '42'],
    ['tohex(255)', 'ff'],
    ['integrate(x^2, x, 0, 1)', '0.3333333333'],
    ['limit(1/x, x, inf)', '0'],
  ])('%s = %s', (input, expected) => {
    expect(answer(input)).toBe(expected)
  })

  it('solves a linear equation and keeps the value', () => {
    expect(answer('2x = 12.5')).toBe('x = 6.25')
    expect(answer('10y = 23.7', 'y + 1')).toBe('3.37')
  })

  it('shares variables and functions between rows', () => {
    expect(answer('a = 5', 'f(t) = a*t', 'f(3)')).toBe('15')
  })

  it('reports errors instead of wrong answers', () => {
    expect(evaluateRows(['x^2 = 4'])[0].status).toBe('error')
    expect(evaluateRows(['1 +'])[0].status).toBe('error')
  })
})
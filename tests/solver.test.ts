import { describe, expect, it } from 'vitest'
import { derivativeSteps, solveEquations } from '../src/features/solver/solver'

const last = (text: string) => solveEquations(text).at(-1)!.tex

describe('step-by-step solver', () => {
  it('solves quadratic equations', () => {
    expect(last('x^2 - 5x + 6 = 0')).toContain('x_1 = 3')
    expect(last('x^2 - 5x + 6 = 0')).toContain('x_2 = 2')
  })

  it('gives complex roots', () => {
    expect(last('x^2 + 2x + 5 = 0')).toBe('x = -1 \\pm 2i')
  })

  it('solves linear and simultaneous equations', () => {
    expect(last('2x = 12.5')).toContain('6.25')
    expect(last('2x + y - z = 8\n-3x - y + 2z = -11\n-2x + y + 2z = -3')).toBe('x = 2,\\quad y = 3,\\quad z = -1')
  })

  it('refuses what it cannot solve', () => {
    expect(() => solveEquations('x^3 = 8')).toThrow()
    expect(() => solveEquations('x + y = 1\nx + y = 2')).toThrow()
  })

  it('shows derivative steps', () => {
    const steps = derivativeSteps('x^2 * sin(x)')
    expect(steps.map((s) => s.text)).toContain('Product rule')
  })
})
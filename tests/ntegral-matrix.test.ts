import { describe, expect, it } from 'vitest'
import { integralSteps } from '../src/features/solver/integral'
import { determinantSteps, inverseSteps } from '../src/features/solver/matrix'

describe('integration steps', () => {
  // the solver differentiates its own answer and throws if it is wrong
  it.each([
    '3x^2 + 2x - 5', 'sin(2x)', 'exp(3x)', '1/(2x+1)', 'sqrt(x)', '(2x+1)^4',
    'x * exp(2x)', 'x^2 * sin(x)', 'x * log(x)', '2x * cos(x^2)', '5/x^2',
  ])('integrates %s', (f) => {
    expect(() => integralSteps(f)).not.toThrow()
  })

  it('evaluates a definite integral', () => {
    expect(integralSteps('x^2, 0, 3').at(-1)!.tex).toContain('= 9')
  })

  it('refuses what it has no rule for', () => {
    expect(() => integralSteps('exp(x^2)')).toThrow()
  })
})

describe('matrix steps', () => {
  it('finds a determinant', () => {
    expect(determinantSteps('1 2\n3 4').at(-1)!.tex).toContain('= -2')
  })

  it('finds an inverse', () => {
    expect(inverseSteps('1 2\n3 4').at(-1)!.tex).toContain('-2 & 1 \\\\ 1.5 & -0.5')
    expect(() => inverseSteps('1 2\n2 4')).toThrow()
  })
})
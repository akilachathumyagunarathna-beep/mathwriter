import { describe, expect, it } from 'vitest'
import { addBits, newCpu, rotate, signed8, step, textBytes, toBits } from '../src/features/computer/logic'

describe('computer lab', () => {
  it('shows bytes', () => {
    expect(toBits(65)).toBe('01000001')
    expect(signed8(255)).toBe(-1)
    expect(textBytes('අ')[0].bytes).toEqual([224, 182, 133])
  })

  it('adds bit by bit', () => {
    expect(addBits(27, 15).sum).toBe(42)
    expect(addBits(200, 100)).toMatchObject({ sum: 44, overflow: 1 })
  })

  it('rotates a picture', () => {
    expect(rotate([[1, 2], [3, 4]])).toEqual([[3, 1], [4, 2]])
  })

  it('runs a program', () => {
    const program = ['LOAD 3', 'STORE 0', 'LOAD 4', 'ADD 0', 'OUT', 'HALT']
    let cpu = newCpu()
    while (!cpu.halted) cpu = step(cpu, program)
    expect(cpu.output).toEqual([7])
  })

  it('rejects unknown instructions', () => {
    expect(() => step(newCpu(), ['JUMP 1'])).toThrow()
  })
})
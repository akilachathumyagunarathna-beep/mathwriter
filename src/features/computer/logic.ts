export const toBits = (n: number, width = 8) => (n >>> 0).toString(2).padStart(width, '0').slice(-width)

// the same 8 bits read as a signed number (two's complement)
export const signed8 = (n: number) => (n > 127 ? n - 256 : n)

export const textBytes = (text: string) =>
  [...text].map((char) => ({
    char,
    code: char.codePointAt(0)!,
    bytes: [...new TextEncoder().encode(char)],
  }))

export const GATES = {
  AND: (a: number, b: number) => a & b,
  OR: (a: number, b: number) => a | b,
  XOR: (a: number, b: number) => a ^ b,
  NAND: (a: number, b: number) => 1 - (a & b),
  NOR: (a: number, b: number) => 1 - (a | b),
  XNOR: (a: number, b: number) => 1 - (a ^ b),
}

// adds two 8-bit numbers the way an adder circuit does, one bit at a time
export function addBits(a: number, b: number) {
  let carry = 0
  let sum = 0
  const columns = []
  for (let i = 0; i < 8; i++) {
    const x = (a >> i) & 1
    const y = (b >> i) & 1
    const out = x ^ y ^ carry
    const next = (x & y) | (carry & (x ^ y))
    columns.unshift({ a: x, b: y, carryIn: carry, sum: out, carryOut: next })
    sum |= out << i
    carry = next
  }
  return { sum, overflow: carry, columns }
}

// ---- pictures are matrices of numbers 0..255 ----
export type Image = number[][]

export const invert = (m: Image) => m.map((r) => r.map((v) => 255 - v))
export const mirror = (m: Image) => m.map((r) => [...r].reverse())
export const transpose = (m: Image) => m[0].map((_, c) => m.map((r) => r[c]))
export const rotate = (m: Image) => mirror(transpose(m))

// every new pixel = weighted sum of its 3x3 neighbours (used in photo filters and AI)
export function convolve(m: Image, kernel: number[][]) {
  return m.map((row, y) =>
    row.map((_, x) => {
      let total = 0
      for (let j = -1; j <= 1; j++) {
        for (let i = -1; i <= 1; i++) total += (m[y + j]?.[x + i] ?? 0) * kernel[j + 1][i + 1]
      }
      return Math.min(255, Math.max(0, Math.round(total)))
    }),
  )
}

export const KERNELS = {
  Blur: Array.from({ length: 3 }, () => [1 / 9, 1 / 9, 1 / 9]),
  Edges: [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]],
}

// ---- a tiny processor with one register (A) and 16 memory cells ----
export type Cpu = { a: number; pc: number; memory: number[]; output: number[]; halted: boolean }

export const newCpu = (): Cpu => ({ a: 0, pc: 0, memory: Array(16).fill(0), output: [], halted: false })

export function step(cpu: Cpu, program: string[]): Cpu {
  if (cpu.halted || cpu.pc >= program.length) return { ...cpu, halted: true }
  const [name, arg] = program[cpu.pc].trim().toUpperCase().split(/\s+/)
  const n = Number(arg)
  const next = { ...cpu, memory: [...cpu.memory], output: [...cpu.output], pc: cpu.pc + 1 }
  const address = () => {
    if (!Number.isInteger(n) || n < 0 || n > 15) throw new Error(`Line ${cpu.pc + 1}: memory address is 0-15`)
    return n
  }
  const value = () => {
    if (!Number.isInteger(n) || n < 0 || n > 255) throw new Error(`Line ${cpu.pc + 1}: number is 0-255`)
    return n
  }
  if (name === 'LOAD') next.a = value()
  else if (name === 'READ') next.a = next.memory[address()]
  else if (name === 'STORE') next.memory[address()] = next.a
  else if (name === 'ADD') next.a = (next.a + next.memory[address()]) & 255
  else if (name === 'SUB') next.a = (next.a - next.memory[address()]) & 255
  else if (name === 'JNZ') { if (next.a !== 0) next.pc = value() - 1 }
  else if (name === 'OUT') next.output.push(next.a)
  else if (name === 'HALT') next.halted = true
  else throw new Error(`Line ${cpu.pc + 1}: unknown instruction "${name}"`)
  return next
}
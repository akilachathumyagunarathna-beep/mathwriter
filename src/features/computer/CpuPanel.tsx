import { useState } from 'react'
import { newCpu, step, toBits, type Cpu } from './logic'

const button = 'rounded border border-slate-600 px-3 py-1'

// adds 5 + 4 + 3 + 2 + 1
const SAMPLE = `LOAD 1
STORE 1
LOAD 5
STORE 0
LOAD 0
STORE 2
READ 2
ADD 0
STORE 2
READ 0
SUB 1
STORE 0
JNZ 7
READ 2
OUT
HALT`

export default function CpuPanel() {
  const [source, setSource] = useState(SAMPLE)
  const [cpu, setCpu] = useState<Cpu>(newCpu)
  const [error, setError] = useState('')
  const program = source.split('\n').filter((l) => l.trim())

  const run = (all: boolean) => {
    try {
      let next = step(cpu, program)
      // the limit stops endless loops
      for (let i = 0; all && !next.halted && i < 10000; i++) next = step(next, program)
      setCpu(next)
      setError(all && !next.halted ? 'Stopped: possible endless loop' : '')
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-slate-700 bg-[#1a1d24] p-3">
      <p>CPU එකක් කරන්නේ <b>fetch → decode → execute</b> නැවත නැවත. Step ඔබමින් register සහ memory වෙනස් වෙන හැටි බලන්න.</p>
      <div className="flex flex-wrap gap-4">
        <textarea
          value={source}
          onChange={(e) => { setSource(e.target.value); setCpu(newCpu()); setError('') }}
          rows={17}
          className="w-32 rounded border border-slate-700 bg-slate-900 p-2 font-mono"
        />
        <div className="flex flex-col gap-2 font-mono">
          <p>PC (next line): {cpu.pc + 1} {cpu.halted ? '· HALTED' : `· ${program[cpu.pc] ?? ''}`}</p>
          <p>A register: {cpu.a} = {toBits(cpu.a)}</p>
          <div className="grid grid-cols-4 gap-1 text-xs">
            {cpu.memory.map((v, i) => (
              <div key={i} className="rounded border border-slate-700 px-2 py-1">M{i}: <b>{v}</b></div>
            ))}
          </div>
          <p>Output: {cpu.output.join(', ') || '—'}</p>
          <div className="flex gap-2">
            <button className={button} disabled={cpu.halted} onClick={() => run(false)}>Step</button>
            <button className={button} disabled={cpu.halted} onClick={() => run(true)}>Run</button>
            <button className={button} onClick={() => { setCpu(newCpu()); setError('') }}>Reset</button>
          </div>
          {error && <p className="text-red-400">{error}</p>}
        </div>
      </div>
      <p className="text-xs text-slate-400">LOAD n · READ m · STORE m · ADD m · SUB m · JNZ line · OUT · HALT (m = memory 0-15)</p>
    </section>
  )
}
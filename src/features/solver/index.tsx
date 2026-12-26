import { useState } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import type { Feature } from '../registry'
import { derivativeSteps, solveEquations, type Step } from './solver'
import { integralSteps } from './integral'
import { determinantSteps, inverseSteps } from './matrix'

const MODES = {
  equations: { title: 'Equations', hint: 'One equation per line', solve: solveEquations, examples: ['2x^2 - 4x - 6 = 0', 'x^2 + 2x + 5 = 0', '2x + y - z = 8\n-3x - y + 2z = -11\n-2x + y + 2z = -3'] },
  derivative: { title: 'Derivative', hint: 'Function of x', solve: (t: string) => derivativeSteps(t), examples: ['x^2 * sin(x)', 'sqrt(3*x^2 + 1)', 'exp(2x) / (x + 1)'] },
  integral: { title: 'Integral', hint: 'x^2  or  x^2, 0, 1', solve: integralSteps, examples: ['3x^2 + 2x - 5', 'x * exp(2x)', '2x * cos(x^2)', 'x^2, 0, 3'] },
  determinant: { title: 'Determinant', hint: 'One matrix row per line: 1 2 3', solve: determinantSteps, examples: ['2 1 1\n1 3 2\n1 0 0'] },
  inverse: { title: 'Inverse matrix', hint: 'One matrix row per line: 1 2', solve: inverseSteps, examples: ['1 2\n3 4', '2 1 1\n1 3 2\n1 0 0'] },
}
type Mode = keyof typeof MODES

const draw = (tex: string) => katex.renderToString(tex, { throwOnError: false, displayMode: true })

function Solver() {
  const [mode, setMode] = useState<Mode>('equations')
  const [text, setText] = useState(MODES.equations.examples[0])

  let steps: Step[] = []
  let error = ''
  try {
    if (text.trim()) steps = MODES[mode].solve(text)
  } catch (e) {
    error = (e as Error).message
  }

  const choose = (next: Mode) => {
    setMode(next)
    setText(MODES[next].examples[0])
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-3 p-3">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(MODES) as Mode[]).map((m) => (
          <button key={m} onClick={() => choose(m)} className={`rounded-full border px-3 py-1 ${m === mode ? 'border-blue-500 bg-blue-600 text-white' : 'border-slate-700'}`}>
            {MODES[m].title}
          </button>
        ))}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder={MODES[mode].hint}
        className="rounded border border-slate-700 bg-slate-900 p-2 font-mono"
      />
      <div className="flex flex-wrap gap-2 text-xs">
        {MODES[mode].examples.map((example, i) => (
          <button key={example} onClick={() => setText(example)} className="rounded border border-slate-600 px-2 py-1">
            Example {i + 1}
          </button>
        ))}
      </div>
      {error && <p className="text-red-400">{error}</p>}
      {steps.map((step, i) => (
        <section key={i} className="rounded-lg border border-slate-700 bg-[#1a1d24] p-3">
          <p className="text-blue-400">
            පියවර {i + 1}: {step.text}
          </p>
          <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: draw(step.tex) }} />
        </section>
      ))}
    </div>
  )
}

const feature: Feature = { id: 'solver', title: 'Solver', order: 1.5, Screen: Solver }

export default feature
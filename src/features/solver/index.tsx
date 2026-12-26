import { useState } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import type { Feature } from '../registry'
import { derivativeSteps, solveEquations, type Step } from './solver'

const EXAMPLES = {
  equations: ['2x^2 - 4x - 6 = 0', 'x^2 + 2x + 5 = 0', '2x + y - z = 8\n-3x - y + 2z = -11\n-2x + y + 2z = -3'],
  derivative: ['x^2 * sin(x)', 'sqrt(3*x^2 + 1)', 'exp(2x) / (x + 1)'],
}
type Mode = keyof typeof EXAMPLES

const draw = (tex: string) => katex.renderToString(tex, { throwOnError: false, displayMode: true })

function Solver() {
  const [mode, setMode] = useState<Mode>('equations')
  const [text, setText] = useState(EXAMPLES.equations[0])

  let steps: Step[] = []
  let error = ''
  try {
    if (text.trim()) steps = mode === 'equations' ? solveEquations(text) : derivativeSteps(text)
  } catch (e) {
    error = (e as Error).message
  }

  const choose = (next: Mode) => {
    setMode(next)
    setText(EXAMPLES[next][0])
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-3 p-3">
      <div className="flex gap-2">
        {(['equations', 'derivative'] as const).map((m) => (
          <button key={m} onClick={() => choose(m)} className={`rounded-full border px-3 py-1 ${m === mode ? 'border-blue-500 bg-blue-600 text-white' : 'border-slate-700'}`}>
            {m === 'equations' ? 'Equations' : 'Derivative'}
          </button>
        ))}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder={mode === 'equations' ? 'One equation per line' : 'Function of x'}
        className="rounded border border-slate-700 bg-slate-900 p-2 font-mono"
      />
      <div className="flex flex-wrap gap-2 text-xs">
        {EXAMPLES[mode].map((example, i) => (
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
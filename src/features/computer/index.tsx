import { useState } from 'react'
import type { Feature } from '../registry'
import { Adder, Colour, Logic, Numbers, Pixels, Text } from './panels'
import CpuPanel from './CpuPanel'

const LABS = {
  'Bits & numbers': Numbers,
  'Text': Text,
  'Pixels': Pixels,
  'Colour': Colour,
  'Logic gates': Logic,
  'Adder': Adder,
  'CPU': CpuPanel,
}
type Lab = keyof typeof LABS

function Computer() {
  const [lab, setLab] = useState<Lab>('Bits & numbers')
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-3 p-3">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(LABS) as Lab[]).map((name) => (
          <button key={name} onClick={() => setLab(name)} className={`rounded-full border px-3 py-1 ${name === lab ? 'border-blue-500 bg-blue-600 text-white' : 'border-slate-700'}`}>
            {name}
          </button>
        ))}
      </div>
      {/* hidden, not removed, so each experiment keeps its values */}
      {Object.entries(LABS).map(([name, Panel]) => (
        <div key={name} hidden={name !== lab}>
          <Panel />
        </div>
      ))}
    </div>
  )
}

const feature: Feature = { id: 'computer', title: 'Computer', order: 2.7, Screen: Computer }

export default feature
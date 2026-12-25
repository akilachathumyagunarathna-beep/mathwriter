import { useEffect, useState } from 'react'
import Toolbar from './Toolbar'
import InsertTab from './InsertTab'
import { rememberSelection } from './editorDom'
import CommandBlocks from './CommandBlocks'

export default function Ribbon() {
  const [tab, setTab] = useState<'Home' | 'Insert'>('Home')

  useEffect(() => {
    document.addEventListener('selectionchange', rememberSelection)
    return () => document.removeEventListener('selectionchange', rememberSelection)
  }, [])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-1 border-b border-slate-700">
        {(['Home', 'Insert'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1 border-b-2 ${t === tab ? 'border-blue-500 text-blue-400' : 'border-transparent'}`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'Home' ? <Toolbar /> : <InsertTab />}
      <CommandBlocks />
    </div>
  )
}
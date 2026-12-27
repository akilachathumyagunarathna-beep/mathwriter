import { useEffect, useState } from 'react'
import { useSettings } from './lib/settings'
import { features } from './features/registry'
import FileSync from './FileSync'
import { installKeyboard } from './lib/keyboard'

export default function App() {
  useEffect(() => installKeyboard(), [])
  const [activeId, setActiveId] = useState(features[0].id)
  const { theme, angle } = useSettings()
          useEffect(() => {
          document.documentElement.classList.toggle('light', theme === 'light')
        }, [theme])
  const Screen = (features.find((f) => f.id === activeId) ?? features[0]).Screen

  return (
    <div className="h-full flex flex-col bg-[#111318] text-slate-200 text-sm">
      <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#0c0e13] border-b border-slate-700 font-semibold text-base">
          MathWriter 
          <FileSync />
      </header>

      <nav className="flex gap-1 px-3 pt-2 border-b border-slate-700 overflow-x-auto">
        {features.map((f) => (
          <button
            key={f.id}
            onClick={() => setActiveId(f.id)}
            className={`px-3 py-2 whitespace-nowrap border-b-2 ${
              f.id === activeId ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400'
            }`}
          >
            {f.title}
          </button>
        ))}
      </nav>

      <main className="flex-1 min-h-0 overflow-auto">
        <Screen />
      </main>

      <footer className="flex gap-4 px-4 py-1 bg-blue-600 text-white text-xs">
        <span>READY</span>
        <span>Angle: {angle}</span>
      </footer>
    </div>
  )
}

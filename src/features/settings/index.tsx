import type { ChangeEvent } from 'react'
import type { Feature } from '../registry'
import { useSettings } from '../../lib/settings'
import { useState } from 'react'
import HelpWindow from './HelpWindow'

const box = 'rounded-lg border border-slate-700 bg-[#1a1d24] p-4 flex flex-col gap-3'
const field = 'rounded bg-slate-900 border border-slate-700 px-2 py-1'
const button = 'rounded border border-slate-600 px-3 py-1 cursor-pointer'

// everything the app saves in this browser starts with "mathwriter"
const appKeys = () => Object.keys(localStorage).filter((k) => k.startsWith('mathwriter'))

function backup() {
  const data = Object.fromEntries(appKeys().map((k) => [k, localStorage.getItem(k)]))
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'mathwriter-full-backup.json'
  a.click()
  URL.revokeObjectURL(url)
}

async function restore(e: ChangeEvent<HTMLInputElement>) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file || !confirm('Replace the data in this browser with the backup?')) return
  try {
    const entries = Object.entries(JSON.parse(await file.text())).filter(
      ([k, v]) => k.startsWith('mathwriter') && typeof v === 'string',
    )
    if (!entries.length) throw new Error('empty')
    for (const [k, v] of entries) localStorage.setItem(k, v as string)
    location.reload()
  } catch {
    alert('Cannot restore from this file')
  }
}

function clearAll() {
  if (!confirm('Delete ALL papers, functions, shortcuts and settings? This cannot be undone.')) return
  appKeys().forEach((k) => localStorage.removeItem(k))
  location.reload()
}

function Settings() {
  const { theme, angle, digits, grid, change } = useSettings()
  const [help, setHelp] = useState(false)

  return (
    <div className="mx-auto max-w-lg flex flex-col gap-3 p-4">
      <section className={box}>
        <h2 className="font-semibold">Help</h2>
        <button className={button} onClick={() => setHelp(true)}>📖 User guide</button>
        <a href={`${import.meta.env.BASE_URL}MathWriter-Guide.pdf`} download className={`${button} text-center`}>
          ⬇ Download PDF guide
        </a>
      </section>
          {help && <HelpWindow onClose={() => setHelp(false)} />}
      <section className={box}>
        <h2 className="font-semibold">Appearance</h2>
        <label className="flex justify-between">
          Theme
          <select className={field} value={theme} onChange={(e) => change({ theme: e.target.value as 'dark' | 'light' })}>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </label>
      </section>

      <section className={box}>
        <h2 className="font-semibold">Calculator</h2>
        <label className="flex justify-between">
          Angle
          <select className={field} value={angle} onChange={(e) => change({ angle: e.target.value as 'RAD' | 'DEG' })}>
            <option value="RAD">Radians</option>
            <option value="DEG">Degrees</option>
          </select>
        </label>
        <label className="flex justify-between">
          Significant digits
          <select className={field} value={digits} onChange={(e) => change({ digits: Number(e.target.value) })}>
            {[4, 6, 8, 10, 14].map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <label className="flex justify-between">
          Graph grid
          <input type="checkbox" checked={grid} onChange={(e) => change({ grid: e.target.checked })} />
        </label>
      </section>

      <section className={box}>
        <h2 className="font-semibold">Data</h2>
        <div className="flex flex-wrap gap-2">
          <button className={button} onClick={backup}>Full backup</button>
          <label className={button}>
            Restore
            <input type="file" accept=".json" onChange={restore} className="hidden" />
          </label>
          <button className={`${button} text-red-400`} onClick={clearAll}>Delete all data</button>
        </div>
      </section>
    </div>
  )
}

const feature: Feature = { id: 'settings', title: 'Settings', order: 3, Screen: Settings }

export default feature
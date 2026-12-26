import { useEffect, useState } from 'react'
import { evaluateRows } from '../../lib/evaluate'
import { allSymbols } from '../symbolwriter/customs'
import { NAMES_BUILTIN } from '../symbolwriter/symbols'
import { BLOCK, CALC, GUIDE, LATEX } from './helpData'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { renderBlock } from '../symbolwriter/commandBlock'

const card = 'rounded border border-slate-700 p-2'
const TABS = ['Guide', 'Functions', 'Symbols', 'Equations', 'Command block'] as const

export default function HelpWindow({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Guide')
  const [search, setSearch] = useState('')
  const has = (...texts: string[]) => texts.join(' ').toLowerCase().includes(search.trim().toLowerCase())

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const symbols = tab === 'Symbols' ? Object.entries(allSymbols()).filter(([k, v]) => has(k, v, NAMES_BUILTIN[k] ?? '')) : []

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3" onClick={onClose}>
      <div className="flex h-full w-full max-w-3xl flex-col gap-3 rounded-lg border border-slate-700 bg-[#111318] p-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`border-b-2 px-3 py-1 ${t === tab ? 'border-blue-500 text-blue-400' : 'border-transparent'}`}>
              {t}
            </button>
          ))}
          <button onClick={onClose} className="ml-auto text-red-400">✕ Close</button>
        </div>
        <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="rounded border border-slate-700 bg-slate-900 px-2 py-1" />

        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-3">
          {tab === 'Guide' &&
            Object.entries(GUIDE).map(([title, lines]) => {
              const shown = lines.filter((l) => has(title, l))
              return shown.length === 0 ? null : (
                <section key={title} className={card}>
                  <h3 className="font-semibold text-blue-400">{title}</h3>
                  <ul className="list-disc pl-5">{shown.map((l) => <li key={l}>{l}</li>)}</ul>
                </section>
              )
            })}

          {tab === 'Functions' &&
            Object.entries(CALC).map(([title, items]) => {
              const shown = items.filter(([code, text]) => has(title, code, text))
              return shown.length === 0 ? null : (
                <section key={title} className="flex flex-col gap-1">
                  <h3 className="font-semibold text-blue-400">{title}</h3>
                  {shown.map(([code, text]) => (
                    <div key={code} className={`${card} flex flex-wrap items-center gap-2`}>
                      <code className="whitespace-pre-line">{code}</code>
                      <span>→ <b>{evaluateRows(code.split('\n')).at(-1)!.answer}</b></span>
                      <span className="ml-auto text-xs text-slate-400">{text}</span>
                      <button title="Copy" onClick={() => navigator.clipboard.writeText(code)}>⧉</button>
                    </div>
                  ))}
                </section>
              )
            })}

            {tab === 'Equations' && (
            <>
                <p className="text-xs">Insert → Equation, type the code, check the preview, then Insert.</p>
                {Object.entries(LATEX).map(([title, items]) => {
                const shown = items.filter(([code, text]) => has(title, code, text))
                return shown.length === 0 ? null : (
                    <section key={title} className="flex flex-col gap-1">
                    <h3 className="font-semibold text-blue-400">{title}</h3>
                    {shown.map(([code, text]) => (
                        <div key={code} className={`${card} flex flex-wrap items-center gap-3`}>
                        <code>{code}</code>
                        <span dangerouslySetInnerHTML={{ __html: katex.renderToString(code, { throwOnError: false }) }} />
                        <span className="ml-auto text-xs text-slate-400">{text}</span>
                        <button title="Copy" onClick={() => navigator.clipboard.writeText(code)}>⧉</button>
                        </div>
                    ))}
                    </section>
                )
                })}
            </>
            )}

            {tab === 'Command block' && (
            <>
                <p className="text-xs">Insert → Command block. Enter = new line, Ctrl+Enter = finish.</p>
                {BLOCK.filter(([code, text]) => has(code, text)).map(([code, text]) => (
                <div key={code} className={`${card} flex flex-col gap-2`}>
                    <div className="flex items-start gap-2">
                    <code className="whitespace-pre-line">{code}</code>
                    <span className="ml-auto text-xs text-slate-400">{text}</span>
                    <button title="Copy" onClick={() => navigator.clipboard.writeText(code)}>⧉</button>
                    </div>
                    <div className="rounded bg-white p-2 text-slate-900" dangerouslySetInnerHTML={{ __html: renderBlock(code, true, []) }} />
                </div>
                ))}
            </>
            )}




          {tab === 'Symbols' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
              {symbols.map(([k, v]) => (
                <div key={k} className={`${card} flex gap-2`}>
                  <span className="min-w-6 truncate text-lg">{v}</span>
                  <code className="truncate">{k}</code>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
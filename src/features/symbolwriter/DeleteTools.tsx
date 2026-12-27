import { useState } from 'react'
import { createPortal } from 'react-dom'
import { changed, editor } from './editorDom'

type Props = { picked: HTMLElement | null; onDelete: () => void; onCleared: () => void }

const CHOICES: Record<string, [label: string, selector: string]> = {
  eq: ['All equations', '.eq'],
  obj: ['All pictures and shapes', '.obj, img'],
  cmd: ['All command blocks', '.cmd'],
  page: ['Whole page', '*'],
}

export default function DeleteTools({ picked, onDelete, onCleared }: Props) {
  const [before, setBefore] = useState<string | null>(null) // page before the last delete

  const clear = (choice: string) => {
    const [label, selector] = CHOICES[choice]
    const page = editor()
    if (choice !== 'page' && !page.querySelector(selector)) return alert('Nothing to delete')
    if (!confirm(`Delete: ${label}?`)) return
    setBefore(page.innerHTML)
    if (choice === 'page') page.innerHTML = ''
    else page.querySelectorAll(selector).forEach((el) => el.remove())
    onCleared()
    changed()
  }

  const undo = () => {
    editor().innerHTML = before!
    setBefore(null)
    changed()
  }

  return (
    <>
      <select
        value=""
        onChange={(e) => clear(e.target.value)}
        className="rounded border border-red-800 bg-[#1a1d24] px-2 py-1 text-red-400"
      >
        <option value="" disabled>🗑 Delete…</option>
        {Object.entries(CHOICES).map(([key, [label]]) => (
          <option key={key} value={key}>{label}</option>
        ))}
      </select>
      {before !== null && (
        <button onClick={undo} className="rounded border border-slate-600 px-2 py-1">↶ Undo delete</button>
      )}

      {/* stays on screen, also on a phone */}
      {picked &&
        createPortal(
          <button
            onClick={onDelete}
            className="fixed bottom-10 right-3 z-40 rounded-full bg-red-600 px-4 py-3 text-sm text-white shadow-lg"
          >
            🗑 Delete selected
          </button>,
          document.body,
        )}
    </>
  )
}
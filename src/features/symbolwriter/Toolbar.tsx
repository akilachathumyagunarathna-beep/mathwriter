import { useEffect, useRef } from 'react'

const BUTTONS: [label: string, title: string, command: string, value?: string][] = [
  ['↶', 'Undo', 'undo'],
  ['↷', 'Redo', 'redo'],
  ['B', 'Bold', 'bold'],
  ['I', 'Italic', 'italic'],
  ['U', 'Underline', 'underline'],
  ['S', 'Strikethrough', 'strikeThrough'],
  ['x²', 'Superscript', 'superscript'],
  ['x₂', 'Subscript', 'subscript'],
  ['H1', 'Heading 1', 'formatBlock', 'H1'],
  ['H2', 'Heading 2', 'formatBlock', 'H2'],
  ['¶', 'Normal text', 'formatBlock', 'DIV'],
  ['⯇', 'Align left', 'justifyLeft'],
  ['≡', 'Center', 'justifyCenter'],
  ['⯈', 'Align right', 'justifyRight'],
  ['☰', 'Justify', 'justifyFull'],
  ['• List', 'Bullet list', 'insertUnorderedList'],
  ['1. List', 'Numbered list', 'insertOrderedList'],
  ['Tx', 'Clear formatting', 'removeFormat'],
]

const FONTS = ['Arial', 'Calibri', 'Times New Roman', 'Courier New', 'Iskoola Pota']
const SIZES = [['2', '10'], ['3', '12'], ['4', '14'], ['5', '18'], ['6', '24'], ['7', '36']]
const style = 'rounded border border-slate-700 bg-[#1a1d24] px-2 py-1 hover:bg-slate-700'

const editor = () => document.querySelector<HTMLElement>('.note')!

// '#0f172a' is the normal text colour of the page
const TEXT_COLORS = ['#0f172a', '#dc2626', '#ea580c', '#16a34a', '#2563eb', '#7c3aed', '#6b7280']
const MARK_COLORS = ['transparent', '#fef08a', '#bbf7d0', '#bfdbfe', '#fbcfe8', '#fed7aa']

// the last selection made inside the page
let saved: Range | null = null

// puts the selection back, then runs the command
function run(command: string, value?: string) {
  const sel = window.getSelection()!
  editor().focus()
  if (saved) {
    sel.removeAllRanges()
    sel.addRange(saved)
  }
  document.execCommand(command, false, value)
}

type PaletteProps = { label: string; command: string; colors: string[] }

function Palette({ label, command, colors }: PaletteProps) {
  const wheel = useRef<HTMLInputElement>(null)

  // "change" fires once, when the colour wheel choice is finished
  useEffect(() => {
    const input = wheel.current!
    const pick = () => run(command, input.value)
    input.addEventListener('change', pick)
    return () => input.removeEventListener('change', pick)
  }, [command])

  return (
    <div className="flex items-center gap-1 rounded border border-slate-700 bg-[#1a1d24] px-2 py-1">
      <span className="text-xs">{label}</span>
      {colors.map((c) => (
        <button
          key={c}
          title={c === 'transparent' ? 'No highlight' : c}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => run(command, c)}
          className="w-5 h-5 rounded border border-slate-500 text-xs leading-none"
          style={{ background: c }}
        >
          {c === 'transparent' ? '✕' : ''}
        </button>
      ))}
      <input ref={wheel} type="color" title="More colours" className="w-7 h-5 cursor-pointer" />
    </div>
  )
}

export default function Toolbar() {
  useEffect(() => {
    const remember = () => {
      const sel = window.getSelection()
      const range = sel?.rangeCount ? sel.getRangeAt(0) : null
      if (range && editor()?.contains(range.commonAncestorContainer)) saved = range.cloneRange()
    }
    document.addEventListener('selectionchange', remember)
    return () => document.removeEventListener('selectionchange', remember)
  }, [])

  const newNote = () => {
    if (!confirm('Delete this note and start a new one?')) return
    editor().focus()
    document.execCommand('selectAll')
    document.execCommand('delete')
  }

  // Word opens an HTML file saved with the .doc extension
  const download = () => {
    const html = `<html><head><meta charset="utf-8"></head><body>${editor().innerHTML}</body></html>`
    const url = URL.createObjectURL(new Blob([html], { type: 'application/msword' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'note.doc'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-wrap gap-1">
      <button className={style} onClick={newNote}>New</button>
      <button className={style} onClick={download}>Save .doc</button>
      <button className={style} onClick={() => window.print()}>Print / PDF</button>

      <select className={style} value="" onChange={(e) => run('fontName', e.target.value)}>
        <option value="" disabled>Font</option>
        {FONTS.map((f) => <option key={f}>{f}</option>)}
      </select>
      <select className={style} value="" onChange={(e) => run('fontSize', e.target.value)}>
        <option value="" disabled>Size</option>
        {SIZES.map(([v, pt]) => <option key={v} value={v}>{pt}</option>)}
      </select>
      <Palette label="Text" command="foreColor" colors={TEXT_COLORS} />
      <Palette label="Mark" command="hiliteColor" colors={MARK_COLORS} />

      {BUTTONS.map(([label, title, command, value]) => (
        <button
          key={title}
          title={title}
          onMouseDown={(e) => e.preventDefault()} // keeps the text selected
          onClick={() => run(command, value)}
          className={`min-w-9 ${style}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
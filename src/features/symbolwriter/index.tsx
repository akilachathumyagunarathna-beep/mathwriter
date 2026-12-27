import { useEffect, useRef, useState } from 'react'
import type { Feature } from '../registry'
import { SM_BUILTIN, CATS_BUILTIN, NAMES_BUILTIN } from './symbols'
import { useSuggestions } from './useSuggestions'
import DOMPurify from 'dompurify'
import Ribbon from './Ribbon'
import CustomShortcuts from './CustomShortcuts'
import { allSymbols } from './customs'
import { normalScript, scriptAt } from './editorDom'

const KEY = 'mathwriter-note'
const HTML_KEY = 'mathwriter-note-html'

// after a space, turns a command like "/alpha " into its symbol
function convertCommand() {
  const sel = window.getSelection()
  const node = sel?.anchorNode
  if (!sel || !node || node.nodeType !== Node.TEXT_NODE) return

  const end = sel.anchorOffset
  const word = node.textContent!.slice(0, end).match(/(\S+)\s$/)?.[1]
  if (!word) return

  // try every "/" from the left, so "x/^2" and "/1/2" both work
  for (let i = word.indexOf('/'); i >= 0; i = word.indexOf('/', i + 1)) {
    const symbol = allSymbols()[word.slice(i)]
    if (symbol) {
      sel.setBaseAndExtent(node, end - (word.length - i) - 1, node, end)
      document.execCommand('insertText', false, symbol)
      return
    }
  }
}

function SymbolWriter() {
  const editor = useRef<HTMLDivElement>(null)
  const [category, setCategory] = useState(Object.keys(CATS_BUILTIN)[0])
  const [search, setSearch] = useState('')
  const suggest = useSuggestions()

  useEffect(() => {
   const html = localStorage.getItem(HTML_KEY)
    if (html === null) editor.current!.innerText = localStorage.getItem(KEY) ?? ''
    else editor.current!.innerHTML = DOMPurify.sanitize(html, { ADD_ATTR: ['contenteditable'] })
    editor.current!.querySelectorAll('.cmd-host').forEach((old) => old.remove())
    editor.current!.focus()
  }, [])

  const save = () => {
  try {
    localStorage.setItem(HTML_KEY, editor.current!.innerHTML)
  } catch {
    alert('Note is too large to auto-save. Remove some images.')
  }
}

  const insert = (symbol: string) => {
    if (document.activeElement !== editor.current) editor.current!.focus()
    document.execCommand('insertText', false, symbol)
  }

  // search looks in every category, by command or name
  const query = search.trim().toLowerCase()
  const shown = query
    ? Object.keys(SM_BUILTIN).filter((k) => `${k} ${NAMES_BUILTIN[k] ?? ''}`.toLowerCase().includes(query))
    : CATS_BUILTIN[category].filter((k) => SM_BUILTIN[k])

  return (
    <div className="writer-layout h-full flex flex-col md:flex-row gap-3 p-3">
      <div className="flex-1 min-w-0 min-h-0 flex flex-col gap-2">
      <Ribbon />
      <div
        ref={editor}
        contentEditable
        suppressContentEditableWarning
        onInput={() => {
          convertCommand()
          save()
          suggest.update()
        }}
          onKeyDown={(e) => {
          if (e.ctrlKey && (e.key === '.' || e.key === ',')) {
            e.preventDefault()
            document.execCommand(e.key === '.' ? 'superscript' : 'subscript')
            return
          }
          suggest.onKeyDown(e)
          if (e.defaultPrevented) return // the suggestion list used the key

          if ((e.key === ' ' || e.key === 'Escape') && scriptAt()) {
            e.preventDefault()
            normalScript()
            if (e.key === ' ') document.execCommand('insertText', false, ' ')
          }
        }}
        onBlur={suggest.close}
        onMouseUp={suggest.close}
        className="note w-full max-w-[794px] mx-auto flex-1 min-h-60 overflow-auto whitespace-pre-wrap rounded bg-white text-slate-900 p-10 text-base shadow-lg outline-none"/>
        </div>
      <aside className="md:w-72 flex flex-col gap-2 overflow-auto rounded-lg border border-slate-700 bg-[#1a1d24] p-3">
        <CustomShortcuts />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search: integral, pi..."
          className="rounded bg-slate-900 border border-slate-700 px-2 py-1"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded bg-slate-900 border border-slate-700 px-2 py-1"
        >
          {Object.keys(CATS_BUILTIN).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <div className="grid grid-cols-5 gap-1">
          {shown.map((k) => (
            <button
              key={k}
              title={k}
              onMouseDown={(e) => e.preventDefault()} // keeps the cursor in the editor
              onClick={() => insert(SM_BUILTIN[k])}
              className="rounded border border-slate-700 py-1 text-lg hover:bg-slate-700"
            >
              {SM_BUILTIN[k]}
            </button>
          ))}
        </div>
      </aside>
      {suggest.list}
    </div>
  )
}

const feature: Feature = { id: 'symbolwriter', title: 'Symbol Writer', order: 2, Screen: SymbolWriter }

export default feature








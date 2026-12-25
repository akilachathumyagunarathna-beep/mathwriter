import { useState, type KeyboardEvent } from 'react'
import { NAMES_BUILTIN } from './symbols'
import { allSymbols } from './customs'
type Menu = { typed: string; keys: string[]; active: number; left: number; top: number }

// finds what is being typed after "/" just before the cursor
function findMatches(): Menu | null {
  const sel = window.getSelection()
  const node = sel?.anchorNode
  if (!sel?.isCollapsed || !node || node.nodeType !== Node.TEXT_NODE) return null

  const word = node.textContent!.slice(0, sel.anchorOffset).match(/\S+$/)?.[0] ?? ''
  for (let i = word.indexOf('/'); i >= 0; i = word.indexOf('/', i + 1)) {
    const typed = word.slice(i)
    const keys = Object.keys(allSymbols())
      .filter((k) => k.startsWith(typed))
      .sort((a, b) => a.length - b.length)
      .slice(0, 8)
    if (keys.length) {
      const rect = sel.getRangeAt(0).getBoundingClientRect()
      return { typed, keys, active: 0, left: rect.left, top: rect.bottom + 4 }
    }
  }
  return null
}

export function useSuggestions() {
  const [menu, setMenu] = useState<Menu | null>(null)

  const update = () => setMenu(findMatches())
  const close = () => setMenu(null)

  const accept = (key: string) => {
    const sel = window.getSelection()
    const node = sel?.anchorNode
    if (!menu || !sel || !node) return
    // select the typed "/al" and write the symbol over it
    sel.setBaseAndExtent(node, sel.anchorOffset - menu.typed.length, node, sel.anchorOffset)
    document.execCommand('insertText', false, allSymbols()[key])
    close()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!menu) return
    const count = menu.keys.length
    if (e.key === 'ArrowDown') setMenu({ ...menu, active: (menu.active + 1) % count })
    else if (e.key === 'ArrowUp') setMenu({ ...menu, active: (menu.active + count - 1) % count })
    else if (e.key === 'Enter' || e.key === 'Tab') accept(menu.keys[menu.active])
    else if (e.key === 'Escape') close()
    else return
    e.preventDefault()
  }

  const list = menu && (
    <ul
      style={{ left: Math.min(menu.left, window.innerWidth - 230), top: menu.top }}
      className="fixed z-10 w-56 rounded-lg border border-slate-600 bg-[#0c0e13] py-1 shadow-xl"
    >
      {menu.keys.map((k, i) => (
        <li key={k}>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => accept(k)}
            className={`flex w-full gap-3 px-3 py-1 text-left ${i === menu.active ? 'bg-blue-600' : ''}`}
          >
            <span className="w-6 truncate text-center">{allSymbols()[k]}</span>
            <span className="font-mono">{k}</span>
            <span className="truncate text-xs text-slate-400">{NAMES_BUILTIN[k]}</span>
          </button>
        </li>
      ))}
    </ul>
  )

  return { update, close, onKeyDown, list }
}
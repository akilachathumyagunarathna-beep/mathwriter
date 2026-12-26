// shared helpers for working with the page
export const editor = () => document.querySelector<HTMLElement>('.note')!

let saved: Range | null = null // last selection made inside the page

export function rememberSelection() {
  const sel = window.getSelection()
  const range = sel?.rangeCount ? sel.getRangeAt(0) : null
  if (range && editor()?.contains(range.commonAncestorContainer)) saved = range.cloneRange()
}

function restoreSelection() {
  const sel = window.getSelection()!
  // still typing in the page: leave the cursor alone, so on/off buttons work
  const inPage = document.activeElement === editor() && editor().contains(sel.anchorNode)
  editor().focus()
  if (!inPage && saved && editor().contains(saved.commonAncestorContainer)) {
    sel.removeAllRanges()
    sel.addRange(saved)
  }
  return sel
}

export function run(command: string, value?: string) {
  restoreSelection()
  document.execCommand(command, false, value)
}

// tells the page that it changed, so it saves
export const changed = () => editor().dispatchEvent(new Event('input', { bubbles: true }))

export function insertHtml(html: string) {
  const sel = restoreSelection()
  const range = sel.getRangeAt(0)
  range.deleteContents()
  const fragment = range.createContextualFragment(html)
  const last = fragment.lastChild
  range.insertNode(fragment)
  if (last) {
    range.setStartAfter(last)
    range.collapse(true)
    sel.removeAllRanges()
    sel.addRange(range)
  }
  changed()
}

// the outermost superscript / subscript around the cursor, or null
export function scriptAt() {
  let node: Node | null = window.getSelection()?.anchorNode ?? null
  let outer: HTMLElement | null = null
  while (node && node !== editor()) {
    if (node instanceof HTMLElement && (/^(SUP|SUB)$/.test(node.tagName) || /^(super|sub)$/.test(node.style.verticalAlign))) {
      outer = node
    }
    node = node.parentNode
  }
  return outer
}

export function normalScript() {
  const sel = restoreSelection()
  if (!sel.isCollapsed) {
    document.execCommand('removeFormat')
    return changed()
  }

  const outer = scriptAt()
  if (!outer) {
    for (const command of ['superscript', 'subscript']) {
      if (document.queryCommandState(command)) document.execCommand(command)
    }
    return
  }

  // a normal-height box with an invisible character holds the cursor
  const normal = document.createElement('span')
  normal.style.verticalAlign = 'baseline'
  normal.textContent = '\u200B'
  outer.after(normal)
  sel.collapse(normal.firstChild, 1)
  changed()
}
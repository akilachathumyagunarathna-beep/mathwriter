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
  editor().focus()
  if (saved && editor().contains(saved.commonAncestorContainer)) {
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
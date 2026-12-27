const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}', '"': '"' }

const type = (text: string) => document.execCommand('insertText', false, text)

// the text box being typed in: a normal input/textarea or the writer page
function field(target: EventTarget | null) {
  if (target instanceof HTMLTextAreaElement) return target
  if (target instanceof HTMLInputElement && target.type === 'text') return target
  return target instanceof HTMLElement && target.isContentEditable ? target : null
}

// selected text and the characters on both sides of the cursor
function around(el: HTMLElement) {
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    const start = el.selectionStart ?? 0
    const end = el.selectionEnd ?? 0
    return { selected: el.value.slice(start, end), before: el.value[start - 1], after: el.value[end] }
  }
  const sel = window.getSelection()!
  const text = sel.anchorNode?.nodeType === Node.TEXT_NODE ? sel.anchorNode.textContent! : ''
  return { selected: sel.toString(), before: text[sel.anchorOffset - 1], after: text[sel.anchorOffset] }
}

// moves the cursor left (-1) or right (+1)
function move(el: HTMLElement, by: number) {
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    const at = (el.selectionStart ?? 0) + by
    el.setSelectionRange(at, at)
  } else {
    const sel = window.getSelection()!
    sel.collapse(sel.anchorNode, sel.anchorOffset + by)
  }
}

function brackets(e: KeyboardEvent) {
  const el = field(e.target)
  if (!el || e.ctrlKey || e.altKey || e.metaKey) return
  const { selected, before, after } = around(el)

  if (e.key in PAIRS && !(e.key === '"' && after === '"')) {
    e.preventDefault()
    type(e.key + selected + PAIRS[e.key]) // wraps the selection, if any
    if (!selected) move(el, -1)
  } else if (!selected && Object.values(PAIRS).includes(e.key) && after === e.key) {
    e.preventDefault()
    move(el, 1) // step over the bracket that is already there
  } else if (e.key === 'Backspace' && !selected && before && after && PAIRS[before] === after) {
    e.preventDefault()
    move(el, 1)
    document.execCommand('delete')
    document.execCommand('delete')
  }
}

export const SHORTCUTS = [
  'Alt + 1…6 : tabs',
  'Alt + L : clear the calculator row',
  'Alt + C : copy the row answer',
  'Alt + Delete : delete the row',
  'Alt + Q : equation (Symbol Writer)',
  'Alt + K : command block (Symbol Writer)',
  'Alt + G : data lab (Symbol Writer)',
  'Alt + / : this list',
]

const buttons = () => [...document.querySelectorAll('button')]
const press = (label: string) => buttons().find((b) => b.textContent?.includes(label))?.click()

function shortcuts(e: KeyboardEvent) {
  if (!e.altKey || e.ctrlKey || e.metaKey) return
  // the calculator row that has the cursor
  const row = (e.target as HTMLElement).closest?.('input')?.parentElement
  const inRow = (title: string) => row?.querySelector<HTMLButtonElement>(`button[title="${title}"]`)?.click()

  const writer: Record<string, string> = { KeyQ: 'Equation', KeyK: 'Command block', KeyG: 'Data lab' }
  const rows: Record<string, string> = { KeyL: 'Clear', KeyC: 'Copy', Delete: 'Delete row' }

  if (/^Digit[1-9]$/.test(e.code)) {
    document.querySelectorAll<HTMLButtonElement>('nav button')[Number(e.code.slice(5)) - 1]?.click()
  } else if (rows[e.code]) inRow(rows[e.code])
  else if (writer[e.code]) {
    // open Symbol Writer, then its Insert tab, then the tool
    press('Symbol Writer')
    setTimeout(() => {
      buttons().find((b) => b.textContent === 'Insert')?.click()
      setTimeout(() => press(writer[e.code]), 50)
    }, 50)
  } else if (e.code === 'Slash') alert(SHORTCUTS.join('\n'))
  else return
  e.preventDefault()
}

// switches both features on; returns the function that switches them off
export function installKeyboard() {
  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.isComposing) return
    shortcuts(e)
    brackets(e)
  }
  document.addEventListener('keydown', onKey)
  return () => document.removeEventListener('keydown', onKey)
}
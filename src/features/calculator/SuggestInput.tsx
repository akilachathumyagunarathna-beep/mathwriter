import { useState, type InputHTMLAttributes, type KeyboardEvent, type SyntheticEvent } from 'react'
import { useRows } from '../../lib/store'
import { suggest } from '../../lib/suggest'

// an input that shows the likely next text in grey, like a code editor
export default function SuggestInput({ value, onKeyDown, onBlur, className, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, 'value'> & { value: string }) {
  const { inputs, defs } = useRows()
  const [cursor, setCursor] = useState<number | null>(null) // null = not typing here
  const [hidden, setHidden] = useState('') // text where Esc was pressed

  // only when nothing but closing brackets is after the cursor
  const typing = cursor !== null && /^[)\]}"]*$/.test(value.slice(cursor)) && hidden !== value
  // the row being typed is not "history"
  const next = typing ? suggest(value.slice(0, cursor!), inputs.filter((row) => row !== value), defs) : null
  const atEnd = cursor === value.length

  const track = (e: SyntheticEvent<HTMLInputElement>) => setCursor(e.currentTarget.selectionStart)

  const accept = (input: HTMLInputElement) => {
    if (!next) return
    const start = input.selectionStart!
    document.execCommand('insertText', false, next.rest)
    // select the example arguments, so typing replaces them
    if (next.args) input.setSelectionRange(start + next.args[0], start + next.args[1])
  }

  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (next && (e.key === 'Tab' || (e.key === 'ArrowRight' && atEnd)) && !e.shiftKey) {
      e.preventDefault()
      accept(e.currentTarget)
    } else if (next && e.key === 'Escape') {
      setHidden(value)
    } else onKeyDown?.(e)
  }

  return (
    <div className="calc-input relative flex-1 min-w-0">
      <input
        {...props}
        value={value}
        onKeyDown={key}
        onSelect={track}
        onFocus={track}
        onBlur={(e) => {
          setCursor(null)
          onBlur?.(e)
        }}
        className={`w-full ${className ?? ''}`}
      />
      {/* grey text on top of the input, after what is already typed */}
      {next && atEnd && value.length < 40 && (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre border border-transparent px-2 py-1 font-mono">
          <span className="invisible">{value}</span>
          <span className="text-slate-500">{next.rest}</span>
        </div>
      )}
      {next && (
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault() // keeps the cursor in the input
            accept(e.currentTarget.parentElement!.querySelector('input')!)
          }}
          className="absolute left-2 top-full z-20 mt-1 max-w-full truncate rounded border border-slate-600 bg-[#0c0e13] px-2 py-1 text-xs"
        >
          <b className="text-blue-400">Tab</b> <code>{next.rest}</code> <span className="text-slate-400">· {next.help}</span>
        </button>
      )}
    </div>
  )
}
const BUTTONS: [label: string, title: string, command: string, value?: string][] = [
  ['B', 'Bold', 'bold'],
  ['I', 'Italic', 'italic'],
  ['U', 'Underline', 'underline'],
  ['x²', 'Superscript', 'superscript'],
  ['x₂', 'Subscript', 'subscript'],
  ['H1', 'Heading 1', 'formatBlock', 'H1'],
  ['H2', 'Heading 2', 'formatBlock', 'H2'],
  ['¶', 'Normal text', 'formatBlock', 'DIV'],
  ['• List', 'Bullet list', 'insertUnorderedList'],
  ['1. List', 'Numbered list', 'insertOrderedList'],
  ['Tx', 'Clear formatting', 'removeFormat'],
]

export default function Toolbar() {
  return (
    <div className="flex flex-wrap gap-1">
      {BUTTONS.map(([label, title, command, value]) => (
        <button
          key={title}
          title={title}
          onMouseDown={(e) => e.preventDefault()} // keeps the text selected
          onClick={() => document.execCommand(command, false, value)}
          className="min-w-9 rounded border border-slate-700 bg-[#1a1d24] px-2 py-1 hover:bg-slate-700"
        >
          {label}
        </button>
      ))}
    </div>
  )
}
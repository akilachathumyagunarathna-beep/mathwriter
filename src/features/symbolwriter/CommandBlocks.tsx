import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import 'katex/dist/katex.min.css'
import { useRows } from '../../lib/store'
import { changed, editor } from './editorDom'
import { renderBlock } from './commandBlock'

type Open = { block: HTMLElement; host: HTMLElement }

// opens a typing box inside the clicked command block
export default function CommandBlocks() {
  const defs = useRows((s) => s.defs)
  const [open, setOpen] = useState<Open | null>(null)
  const [code, setCode] = useState('')
  const [answers, setAnswers] = useState(true)
  const current = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const page = editor()
    const onClick = (e: Event) => {
      const target = e.target as HTMLElement
      if (target.closest('.cmd-host')) return
      const block = target.closest<HTMLElement>('.cmd')
      if (block && block === current.current) return
      current.current = block
      if (!block) return setOpen(null)

      const host = document.createElement('div')
      host.className = 'cmd-host'
      block.append(host)
      block.removeAttribute('data-new')
      setCode(block.dataset.code ?? '')
      setAnswers(block.dataset.answers !== '0')
      setOpen({ block, host })
    }
    page.addEventListener('click', onClick)
    return () => page.removeEventListener('click', onClick)
  }, [])

  // when the box closes, remove it and save
  useEffect(() => {
    if (!open) return
    const { block, host } = open
    return () => {
      host.remove()
      if (current.current === block) current.current = null
      if (block.isConnected) changed()
    }
  }, [open])

  if (!open) return null

  const update = (nextCode: string, nextAnswers: boolean) => {
    setCode(nextCode)
    setAnswers(nextAnswers)
    open.block.dataset.code = nextCode
    open.block.dataset.answers = nextAnswers ? '1' : '0'
    open.block.querySelector('.cmd-out')?.remove()
    open.block.insertAdjacentHTML('afterbegin', renderBlock(nextCode, nextAnswers, defs))
  }

  const preview = renderBlock(code, answers, defs)

  return createPortal(
    <div className="flex flex-col gap-2 rounded border-2 border-blue-500 p-2">
      <textarea
        autoFocus
        value={code}
        rows={Math.max(4, code.split('\n').length + 1)}
        onChange={(e) => update(e.target.value, answers)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' || (e.key === 'Enter' && e.ctrlKey)) setOpen(null)
        }}
        placeholder={'# Find the value of x\n2x = 12.5\nintegrate(x^2, x, 0, 1)\nplot sin(x); x/2'}
        className="w-full rounded border border-slate-300 p-2 font-mono text-sm"
      />
      <div dangerouslySetInnerHTML={{ __html: preview.replace('cmd-out', 'cmd-preview') }} />
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label>
          <input type="checkbox" checked={answers} onChange={(e) => update(code, e.target.checked)} /> Show answers
        </label>
        <button onClick={() => setOpen(null)} className="rounded bg-blue-600 px-3 py-1 text-white">
          Done (Ctrl+Enter)
        </button>
        <button
          onClick={() => {
            open.block.remove()
            setOpen(null)
            changed()
          }}
          className="text-red-600"
        >
          Delete block
        </button>
      </div>
    </div>,
    open.host,
  )
}
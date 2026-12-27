import { useEffect, useState, type ChangeEvent } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { changed, editor, insertHtml } from './editorDom'
import { SHAPES } from './shapes'
import ChartBox from './ChartBox'
import GraphBox from './GraphBox'
import ObjectHandles from './ObjectHandles'
import DataBox from './DataBox'
import DeleteTools from './DeleteTools'

const style = 'rounded border border-slate-700 bg-[#1a1d24] px-2 py-1 hover:bg-slate-700'
const field = 'rounded bg-slate-900 border border-slate-700 px-2 py-1'


const TEMPLATES: [string, string][] = [
  ['a/b', '\\frac{a}{b}'],
  ['√', '\\sqrt{x}'],
  ['xⁿ', 'x^{n}'],
  ['xₙ', 'x_{n}'],
  ['∫', '\\int_{a}^{b} f(x)\\,dx'],
  ['Σ', '\\sum_{i=1}^{n} i'],
  ['lim', '\\lim_{x \\to 0} f(x)'],
  ['d/dx', '\\frac{d}{dx}\\left( f(x) \\right)'],
  ['[ ]', '\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}'],
  ['vec', '\\vec{F}'],
  ['θ°', '\\theta^{\\circ}'],
  ['±', '\\pm'],
]

// html only, so the saved note can be safely cleaned and loaded again
const draw = (tex: string) => katex.renderToString(tex, { throwOnError: false, output: 'html' })

const PAPER = `<h2 style="text-align:center">School / Institute Name</h2>
<div style="text-align:center"><b>Subject</b> · Grade · Term Test</div>
<div>Time: 2 hours <span style="float:right">Total marks: 100</span></div>
<div>Name: ............................................ Index No: ....................</div>
<hr><div><i>Answer all questions.</i></div>
<ol><li>Question text <span style="float:right">(10 marks)</span></li></ol><div><br></div>`

// shrink big photos so the note still fits in browser storage
async function readImage(file: File) {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, 1000 / image.width)
  const canvas = document.createElement('canvas')
  canvas.width = image.width * scale
  canvas.height = image.height * scale
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.85)
}

export default function InsertTab() {
  const [tex, setTex] = useState<string | null>(null) // null = equation box closed
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)
  const [picked, setPicked] = useState<HTMLElement | null>(null)
  const [editing, setEditing] = useState<HTMLElement | null>(null)
  const [box, setBox] = useState<'chart' | 'graph' | 'data' | null>(null)

  // click a picture, shape or equation in the page to pick it
  useEffect(() => {
    const page = editor()
    const pick = (e: Event) => {
      const target = e.target as HTMLElement
      const eq = target.closest<HTMLElement>('.eq')
      setEditing(eq)
      if (eq) setTex(eq.dataset.tex ?? '')
      setPicked(eq ?? target.closest<HTMLElement>('.obj, img'))
    }
    page.addEventListener('click', pick)
    return () => page.removeEventListener('click', pick)
  }, [])

  const putEquation = () => {
    if (!tex?.trim()) return
    if (editing?.isConnected) {
      editing.dataset.tex = tex
      editing.innerHTML = draw(tex)
      changed()
    } else {
      const span = document.createElement('span')
      span.className = 'eq'
      span.contentEditable = 'false'
      span.dataset.tex = tex
      span.innerHTML = draw(tex)
      insertHtml(span.outerHTML + '&nbsp;')
    }
    setEditing(null)
    setTex(null)
  }

  const addImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) insertHtml(`<img src="${await readImage(file)}" style="width:300px;max-width:100%">`)
  }

  const addTable = () => {
    const row = `<tr>${'<td><br></td>'.repeat(cols)}</tr>`
    insertHtml(`<table><tbody>${row.repeat(rows)}</tbody></table><div><br></div>`)
  }


  const remove = () => {
    picked?.remove()
    setPicked(null)
    setEditing(null)
    setTex(null)
    changed()
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="ribbon flex flex-wrap items-center gap-1">
        <button className={style} onClick={() => { setEditing(null); setTex(tex === null ? '' : null) }}>
          ∑ Equation
        </button>
        <label className={`${style} cursor-pointer`}>
          🖼 Image
          <input type="file" accept="image/*" onChange={addImage} className="hidden" />
        </label>

        <span className={style}>
          Table
          <input type="number" min={1} max={20} value={rows} onChange={(e) => setRows(Number(e.target.value))} className="w-12 mx-1 bg-slate-900" />
          ×
          <input type="number" min={1} max={10} value={cols} onChange={(e) => setCols(Number(e.target.value))} className="w-12 mx-1 bg-slate-900" />
          <button onClick={addTable} className="text-blue-400">Add</button>
        </span>

        {SHAPES.map(([name, icon, shape]) => (
          <button
            key={name}
            title={name}
            className={`min-w-9 ${style}`}
            onClick={() => insertHtml(`<span class="obj" contenteditable="false" style="width:140px">${shape}</span>&nbsp;`)}
          >
            {icon}
          </button>
        ))}
        <button className={style} onClick={() => setBox(box === 'chart' ? null : 'chart')}>📊 Chart</button>
        <button className={style} onClick={() => setBox(box === 'graph' ? null : 'graph')}>📈 Graph</button>
        <button
          className={style}
          onClick={() => {
            insertHtml('<div class="cmd" contenteditable="false" data-new="1" data-code=""></div><div><br></div>')
            editor().querySelector<HTMLElement>('.cmd[data-new]')?.click()
          }}
        >
          ⌨ Command block
        </button>
        <button className={style} onClick={() => setBox(box === 'data' ? null : 'data')}>🧮 Data lab</button>
        <button className={style} onClick={() => insertHtml(PAPER)}>Paper header</button>
        <button className={style} onClick={() => insertHtml('<div class="page-break" contenteditable="false"></div><div><br></div>')}>
          Page break
        </button>

          <DeleteTools
              picked={picked?.isConnected ? picked : null}
              onDelete={remove}
              onCleared={() => { setPicked(null); setEditing(null); setTex(null) }}/>
          </div>

          {box === 'chart' && <ChartBox onDone={() => setBox(null)} />}
          {box === 'graph' && <GraphBox onDone={() => setBox(null)} />}
          {box === 'data' && <DataBox onDone={() => setBox(null)} />}
          <ObjectHandles target={picked?.isConnected ? picked : null} />

      {tex !== null && (
        <div className="flex flex-col gap-2 rounded border border-slate-700 p-2">
          <div className="flex flex-wrap gap-1">
            {TEMPLATES.map(([label, code]) => (
              <button key={label} className={style} onClick={() => setTex(`${tex} ${code}`.trim())}>
                {label}
              </button>
            ))}
          </div>
          <input autoFocus value={tex} onChange={(e) => setTex(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && putEquation()} placeholder="LaTeX: \frac{1}{2}" className={`${field} font-mono`} />
          <div className="min-h-10 rounded bg-white p-2 text-slate-900" dangerouslySetInnerHTML={{ __html: draw(tex) }} />
          <button onClick={putEquation} className="self-start rounded bg-blue-600 px-3 py-1">
            {editing ? 'Update' : 'Insert'}
          </button>
        </div>
      )}
    </div>
  )
}
import katex from 'katex'
import { evaluateRows, savedScope } from '../../lib/evaluate'
import { toTex } from '../../lib/tex'
import { graphSvg } from './graphSvg'

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const draw = (tex: string) => katex.renderToString(tex, { throwOnError: false, output: 'html' })

// maths if possible, otherwise plain text
function pretty(text: string) {
  const tex = toTex(text)
  return tex ? draw(tex) : escapeHtml(text)
}

const isNote = (line: string) => line.startsWith('#')
const isPlot = (line: string) => /^plot\s/i.test(line)

// turns the typed lines into the picture of the block
export function renderBlock(code: string, showAnswers: boolean, defs: { code: string }[]) {
  const lines = code.split('\n').map((l) => l.trim())
  // notes and plot lines are not calculations
  const inputs = lines.map((l) => (isNote(l) || isPlot(l) ? '' : l))
  const scope = savedScope(defs)
  const results = evaluateRows(inputs, scope) // fills "scope" line by line

  const html = lines.map((line, i) => {
    if (!line) return ''
    if (isNote(line)) return `<div>${escapeHtml(line.slice(1).trim())}</div>`

    if (isPlot(line)) {
      try {
        const functions = line.slice(4).split(';').filter((f) => f.trim())
        return `<div style="width:360px;max-width:100%">${graphSvg(functions, -10, 10, -5, 5, scope)}</div>`
      } catch (e) {
        return `<div class="cmd-error">${escapeHtml((e as Error).message)}</div>`
      }
    }

    const { answer, status } = results[i]
    if (status === 'error') {
      return `<div class="cmd-error">${escapeHtml(line)} : ${escapeHtml(answer)}</div>`
    }
    // "a = 5" or "f(x) = 2x" need no second copy of the value
    const repeated = !answer || answer === line || (status === 'saved' && line.split('=')[1]?.trim() === answer)
    let result = ''
    if (showAnswers && !repeated) {
      const sign = status === 'solved' ? '\\Rightarrow' : '='
      result = `<span>${draw(sign)}</span><span>${pretty(answer)}</span>`
    }
    return `<div class="cmd-line"><span>${pretty(line)}</span>${result}</div>`
  })

  return `<div class="cmd-out">${html.join('') || '<i>Empty block: click to type</i>'}</div>`
}
import { useState } from 'react'
import { addBits, convolve, GATES, invert, KERNELS, mirror, rotate, signed8, textBytes, toBits, type Image } from './logic'

const box = 'rounded-lg border border-slate-700 bg-[#1a1d24] p-3 flex flex-col gap-3'
const field = 'rounded border border-slate-700 bg-slate-900 px-2 py-1'
const button = 'rounded border border-slate-600 px-3 py-1'

function Bit({ on, onClick }: { on: number; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`h-10 w-8 rounded font-mono text-lg ${on ? 'bg-blue-600 text-white' : 'border border-slate-600'}`}>
      {on}
    </button>
  )
}

function ByteInput({ value, set }: { value: number; set: (n: number) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      {[7, 6, 5, 4, 3, 2, 1, 0].map((i) => (
        <div key={i} className="flex flex-col items-center">
          <span className="text-xs text-slate-400">{2 ** i}</span>
          <Bit on={(value >> i) & 1} onClick={() => set(value ^ (1 << i))} />
        </div>
      ))}
      <input type="number" min={0} max={255} value={value} onChange={(e) => set(Math.min(255, Math.max(0, Number(e.target.value) | 0)))} className={`${field} ml-2 w-20`} />
    </div>
  )
}

export function Numbers() {
  const [n, set] = useState(65)
  return (
    <section className={box}>
      <p>Computer එකේ හැමදේම <b>0 / 1</b> (switch off / on). Bit එකක් click කර අගය වෙනස් කරන්න.</p>
      <ByteInput value={n} set={set} />
      <p className="font-mono">
        Binary {toBits(n)} · Decimal {n} · Hex {n.toString(16).toUpperCase().padStart(2, '0')} · Signed {signed8(n)} · Character “{n > 31 && n < 127 ? String.fromCharCode(n) : '·'}”
      </p>
    </section>
  )
}

export function Text() {
  const [text, setText] = useState('Hi අ')
  return (
    <section className={box}>
      <p>අකුරක් කියන්නේ අංකයක් (Unicode). ඒ අංකය UTF-8 වලින් bytes බවට පත්වෙනවා. ඉංග්‍රීසි අකුරකට byte 1යි, සිංහල අකුරකට 3යි.</p>
      <input value={text} onChange={(e) => setText(e.target.value)} maxLength={40} className={field} />
      <table className="text-left font-mono">
        <thead>
          <tr><th>Char</th><th>Code</th><th>Bytes (binary)</th></tr>
        </thead>
        <tbody>
          {textBytes(text).map((t, i) => (
            <tr key={i} className="border-t border-slate-700">
              <td>{t.char}</td>
              <td>{t.code}</td>
              <td>{t.bytes.map((b) => toBits(b)).join('  ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

const SMILE = ['00111100', '01000010', '10100101', '10000001', '10100101', '10011001', '01000010', '00111100']
const start = (): Image => SMILE.map((r) => [...r].map((c) => Number(c) * 255))

export function Pixels() {
  const [image, setImage] = useState<Image>(start)
  const paint = (y: number, x: number) => setImage(image.map((r, j) => r.map((v, i) => (j === y && i === x ? (v ? 0 : 255) : v))))
  const actions: [string, (m: Image) => Image][] = [
    ['Invert', invert],
    ['Mirror', mirror],
    ['Rotate', rotate],
    ['Blur', (m) => convolve(m, KERNELS.Blur)],
    ['Edges', (m) => convolve(m, KERNELS.Edges)],
    ['Clear', (m) => m.map((r) => r.map(() => 0))],
    ['Reset', start],
  ]
  return (
    <section className={box}>
      <p>Picture එකක් කියන්නේ <b>අංක matrix</b> එකක්. 0 = කළු, 255 = සුදු. Pixel එකක් click කරන්න; filter එකක් කියන්නේ matrix එක මත ගණනයක්.</p>
      <div className="flex flex-wrap gap-4">
        <div className="grid grid-cols-8 gap-px self-start bg-slate-600 p-px">
          {image.flatMap((r, y) =>
            r.map((v, x) => (
              <button key={`${y}-${x}`} aria-label={`pixel ${x},${y}`} onClick={() => paint(y, x)} className="h-8 w-8" style={{ background: `rgb(${v},${v},${v})` }} />
            )),
          )}
        </div>
        <pre className="text-xs leading-6">{image.map((r) => r.map((v) => String(v).padStart(3)).join(' ')).join('\n')}</pre>
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map(([name, change]) => (
          <button key={name} className={button} onClick={() => setImage(change(image))}>{name}</button>
        ))}
      </div>
    </section>
  )
}

export function Colour() {
  const [rgb, setRgb] = useState([37, 99, 235])
  const [r, g, b] = rgb
  const grey = Math.round(0.299 * r + 0.587 * g + 0.114 * b)
  return (
    <section className={box}>
      <p>Screen pixel එකක පාටක් = Red, Green, Blue bytes තුනක් (24 bits, පාට මිලියන 16.7).</p>
      {['Red', 'Green', 'Blue'].map((name, i) => (
        <label key={name} className="flex items-center gap-2">
          <span className="w-12">{name}</span>
          <input type="range" min={0} max={255} value={rgb[i]} onChange={(e) => setRgb(rgb.map((v, n) => (n === i ? Number(e.target.value) : v)))} className="flex-1" />
          <code>{rgb[i]} = {toBits(rgb[i])}</code>
        </label>
      ))}
      <div className="flex gap-2">
        <div className="h-20 flex-1 rounded" style={{ background: `rgb(${r},${g},${b})` }} />
        <div className="h-20 flex-1 rounded" style={{ background: `rgb(${grey},${grey},${grey})` }} />
      </div>
      <code>#{rgb.map((v) => v.toString(16).padStart(2, '0')).join('')} · grey = 0.299R + 0.587G + 0.114B = {grey}</code>
    </section>
  )
}

export function Logic() {
  const [a, setA] = useState(0)
  const [b, setB] = useState(0)
  return (
    <section className={box}>
      <p>Processor එකත් PLC එකත් තීරණ ගන්නේ logic gates වලින්. AND = series contacts, OR = parallel contacts.</p>
      <div className="flex items-center gap-2">A <Bit on={a} onClick={() => setA(1 - a)} /> B <Bit on={b} onClick={() => setB(1 - b)} /></div>
      <div className="grid gap-2 sm:grid-cols-3">
        {Object.entries(GATES).map(([name, gate]) => (
          <div key={name} className="rounded border border-slate-700 p-2">
            <div className="flex justify-between font-semibold">
              {name}
              <span className={`h-5 w-5 rounded-full ${gate(a, b) ? 'bg-green-500' : 'bg-slate-600'}`} />
            </div>
            <table className="w-full text-center font-mono text-xs">
              <tbody>
                <tr><td>A</td><td>B</td><td>Out</td></tr>
                {[[0, 0], [0, 1], [1, 0], [1, 1]].map(([x, y]) => (
                  <tr key={`${x}${y}`} className={x === a && y === b ? 'bg-blue-600 text-white' : ''}>
                    <td>{x}</td><td>{y}</td><td>{gate(x, y)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Adder() {
  const [a, setA] = useState(27)
  const [b, setB] = useState(15)
  const { sum, overflow, columns } = addBits(a, b)
  const rows = [['carry in', 'carryIn'], ['A', 'a'], ['B', 'b'], ['sum', 'sum']] as const
  return (
    <section className={box}>
      <p>එකතු කිරීම = XOR, AND, OR gates පේළියක්. දකුණේ සිට වමට <b>carry</b> එක යනවා.</p>
      <ByteInput value={a} set={setA} />
      <ByteInput value={b} set={setB} />
      <table className="self-start text-center font-mono">
        <tbody>
          {rows.map(([label, key]) => (
            <tr key={key} className={key === 'sum' ? 'border-t-2 border-blue-500' : ''}>
              <th className="pr-3 text-right">{label}</th>
              {columns.map((c, i) => <td key={i} className="w-8">{c[key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="font-mono">{a} + {b} = {sum}{overflow ? ` (overflow! 8 bits මදි, ඇත්ත අගය ${a + b})` : ''}</p>
    </section>
  )
}
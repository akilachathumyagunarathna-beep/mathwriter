export type Field = { key: string; label: string; value: number }
export type Result = { label: string; value: number; unit: string }
export type Formula = {
  title: string
  tex: string
  note: string
  signed?: boolean // zero and negative inputs allowed
  fields: Field[]
  solve: (v: Record<string, number>) => Result[]
}

const f = (key: string, label: string, value: number): Field => ({ key, label, value })
const r = (label: string, value: number, unit: string): Result => ({ label, value, unit })
const R3 = Math.sqrt(3)

// power factor and efficiency must be between 0 and 1
function ratio(x: number, name: string) {
  if (x > 1) throw new Error(`${name} must be 1 or less`)
  return x
}

export const FORMULAS: Formula[] = [
  {
    title: "Ohm's law",
    tex: 'I = \\frac{V}{R},\\quad P = VI',
    note: 'DC or purely resistive loads.',
    fields: [f('V', 'Voltage (V)', 230), f('R', 'Resistance (Ω)', 46)],
    solve: ({ V, R }) => [r('Current', V / R, 'A'), r('Power', (V * V) / R, 'W')],
  },
  {
    title: 'Motor / load current (3-phase)',
    tex: 'I = \\frac{P}{\\sqrt{3}\\,V_L\\,\\cos\\phi\\,\\eta}',
    note: 'P is the motor output (shaft) power. Use the nameplate current when you have it.',
    fields: [f('P', 'Power (kW)', 55), f('V', 'Line voltage (V)', 400), f('pf', 'Power factor', 0.85), f('eff', 'Efficiency', 0.92)],
    solve: ({ P, V, pf, eff }) => {
      const input = P / ratio(eff, 'Efficiency')
      return [r('Current', (input * 1000) / (R3 * V * ratio(pf, 'Power factor')), 'A'), r('Input', input / pf, 'kVA')]
    },
  },
  {
    title: '3-phase power',
    tex: 'S = \\sqrt{3}V_L I,\\quad P = S\\cos\\phi,\\quad Q = S\\sin\\phi',
    note: 'Balanced load.',
    fields: [f('V', 'Line voltage (V)', 400), f('I', 'Current (A)', 100), f('pf', 'Power factor', 0.8)],
    solve: ({ V, I, pf }) => {
      const s = (R3 * V * I) / 1000
      return [r('Apparent S', s, 'kVA'), r('Real P', s * ratio(pf, 'Power factor'), 'kW'), r('Reactive Q', s * Math.sin(Math.acos(pf)), 'kVAr')]
    },
  },
  {
    title: 'Single-phase current',
    tex: 'I = \\frac{P}{V\\cos\\phi}',
    note: 'P is the electrical input power.',
    fields: [f('P', 'Power (kW)', 3), f('V', 'Voltage (V)', 230), f('pf', 'Power factor', 0.9)],
    solve: ({ P, V, pf }) => [r('Current', (P * 1000) / (V * ratio(pf, 'Power factor')), 'A')],
  },
  {
    title: 'Cable voltage drop (3-phase)',
    tex: '\\Delta V = \\sqrt{3}\\,I\\,L\\,(R\\cos\\phi + X\\sin\\phi)',
    note: 'Take R and X per metre from the cable data sheet.',
    fields: [f('I', 'Current (A)', 100), f('L', 'Length (m)', 50), f('R', 'R (mΩ/m)', 0.5), f('X', 'X (mΩ/m)', 0.08), f('pf', 'Power factor', 0.85), f('V', 'Line voltage (V)', 400)],
    solve: ({ I, L, R, X, pf, V }) => {
      const drop = (R3 * I * L * (R * ratio(pf, 'Power factor') + X * Math.sin(Math.acos(pf)))) / 1000
      return [r('Voltage drop', drop, 'V'), r('Drop', (drop / V) * 100, '%')]
    },
  },
  {
    title: 'Power factor correction',
    tex: 'Q_c = P(\\tan\\phi_1 - \\tan\\phi_2)',
    note: 'Capacitor bank size. Check harmonics before choosing capacitors.',
    fields: [f('P', 'Load (kW)', 100), f('a', 'Present PF', 0.75), f('b', 'Target PF', 0.95)],
    solve: ({ P, a, b }) => {
      if (ratio(b, 'Target PF') <= ratio(a, 'Present PF')) throw new Error('Target PF must be higher')
      return [r('Capacitor', P * (Math.tan(Math.acos(a)) - Math.tan(Math.acos(b))), 'kVAr')]
    },
  },
  {
    title: 'Transformer current and fault level',
    tex: 'I_{FL} = \\frac{S}{\\sqrt{3}V},\\quad I_{sc} \\approx \\frac{100\\,I_{FL}}{Z\\%}',
    note: 'Rough estimate at the transformer terminals: supply and cable impedance are ignored.',
    fields: [f('S', 'Rating (kVA)', 1000), f('V', 'Secondary voltage (V)', 400), f('Z', 'Impedance (%)', 5)],
    solve: ({ S, V, Z }) => {
      const full = (S * 1000) / (R3 * V)
      return [r('Full load current', full, 'A'), r('Short circuit', (full * 100) / Z / 1000, 'kA')]
    },
  },
  {
    title: 'Energy and cost',
    tex: 'E = P \\times t',
    note: 'Enter your own price per kWh.',
    fields: [f('P', 'Load (kW)', 5), f('h', 'Hours per day', 8), f('d', 'Days', 30), f('c', 'Price per kWh', 50)],
    solve: ({ P, h, d, c }) => [r('Energy', P * h * d, 'kWh'), r('Cost', P * h * d * c, '')],
  },
]
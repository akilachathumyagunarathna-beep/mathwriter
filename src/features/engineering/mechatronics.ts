import type { Field, Formula, Result } from './formulas'

const f = (key: string, label: string, value: number): Field => ({ key, label, value })
const r = (label: string, value: number, unit: string): Result => ({ label, value, unit })
const rad = (deg: number) => (deg * Math.PI) / 180
const deg = (radians: number) => (radians * 180) / Math.PI

// signed: true = zero and negative inputs are allowed
export const MECHATRONICS: (Formula & { group: string })[] = [
  // Electronics
  { group: 'Electronics', title: 'Voltage divider', tex: 'V_o = V_i\\frac{R_2}{R_1+R_2}', note: 'With no load on the output.',
    fields: [f('Vi', 'Input (V)', 12), f('R1', 'R1 (Ω)', 10000), f('R2', 'R2 (Ω)', 4700)],
    solve: ({ Vi, R1, R2 }) => [r('Output', (Vi * R2) / (R1 + R2), 'V')] },
  { group: 'Electronics', title: 'LED resistor', tex: 'R = \\frac{V_s - V_f}{I}', note: 'Choose the next higher standard value.',
    fields: [f('Vs', 'Supply (V)', 24), f('Vf', 'LED drop (V)', 2), f('I', 'LED current (mA)', 10)],
    solve: ({ Vs, Vf, I }) => {
      if (Vf >= Vs) throw new Error('Supply must be higher than the LED drop')
      return [r('Resistor', ((Vs - Vf) / I) * 1000, 'Ω'), r('Resistor power', ((Vs - Vf) * I) / 1000, 'W')]
    } },
  { group: 'Electronics', title: 'RC filter', tex: '\\tau = RC,\\quad f_c = \\frac{1}{2\\pi RC}', note: 'First-order filter.',
    fields: [f('R', 'R (kΩ)', 10), f('C', 'C (µF)', 1)],
    solve: ({ R, C }) => [r('Time constant', R * C, 'ms'), r('Cut-off', 1000 / (2 * Math.PI * R * C), 'Hz')] },
  { group: 'Electronics', title: 'ADC reading to voltage', tex: 'V = \\frac{N}{2^n - 1}V_{ref}', note: 'Arduino Uno: 10 bits.', signed: true,
    fields: [f('N', 'Reading', 512), f('n', 'Bits', 10), f('V', 'Vref (V)', 5)],
    solve: ({ N, n, V }) => [r('Voltage', (N / (2 ** n - 1)) * V, 'V'), r('One step', (V / (2 ** n - 1)) * 1000, 'mV')] },

  // Mechanical
  { group: 'Mechanical', title: 'Motor torque', tex: 'T = \\frac{60P}{2\\pi n}', note: 'Shaft power and speed.',
    fields: [f('P', 'Power (kW)', 1.5), f('n', 'Speed (rpm)', 1440)],
    solve: ({ P, n }) => [r('Torque', (P * 1000 * 60) / (2 * Math.PI * n), 'N·m')] },
  { group: 'Mechanical', title: 'Gear reduction', tex: 'i = \\frac{z_2}{z_1},\\; n_2 = \\frac{n_1}{i},\\; T_2 = T_1 i\\eta', note: 'One gear pair.',
    fields: [f('z1', 'Driver teeth', 20), f('z2', 'Driven teeth', 60), f('n', 'Input rpm', 1440), f('T', 'Input torque (N·m)', 10), f('e', 'Efficiency (0-1)', 0.95)],
    solve: ({ z1, z2, n, T, e }) => {
      if (e > 1) throw new Error('Efficiency must be 1 or less')
      return [r('Ratio', z2 / z1, ': 1'), r('Output speed', (n * z1) / z2, 'rpm'), r('Output torque', (T * z2 * e) / z1, 'N·m')]
    } },
  { group: 'Mechanical', title: 'Lead screw axis', tex: 'v = n\\,l,\\quad F = \\frac{2\\pi T\\eta}{l}', note: 'Ignores acceleration.',
    fields: [f('n', 'Motor rpm', 600), f('l', 'Lead (mm/rev)', 5), f('T', 'Torque (N·m)', 1), f('e', 'Efficiency (0-1)', 0.9)],
    solve: ({ n, l, T, e }) => [r('Linear speed', (n * l) / 60, 'mm/s'), r('Thrust', (2 * Math.PI * T * e) / (l / 1000), 'N')] },

  // Pneumatics and hydraulics
  { group: 'Fluid power', title: 'Pneumatic cylinder force', tex: 'F = pA', note: 'Theoretical force; real force is lower because of friction.',
    fields: [f('p', 'Pressure (bar)', 6), f('D', 'Bore (mm)', 50), f('d', 'Rod (mm)', 20)],
    solve: ({ p, D, d }) => {
      if (d >= D) throw new Error('Rod must be smaller than the bore')
      const force = (mm2: number) => p * 0.1 * mm2
      return [r('Push', force((Math.PI * D * D) / 4), 'N'), r('Pull', force((Math.PI * (D * D - d * d)) / 4), 'N')]
    } },

  // Control and automation
  { group: 'Control', title: '4-20 mA scaling (PLC)', tex: 'X = X_{min} + \\frac{I-4}{16}(X_{max}-X_{min})', note: 'Below 4 mA usually means a broken wire or faulty sensor.', signed: true,
    fields: [f('I', 'Signal (mA)', 12), f('a', 'Value at 4 mA', 0), f('b', 'Value at 20 mA', 10)],
    solve: ({ I, a, b }) => {
      if (I < 4 || I > 20) throw new Error('Signal is outside 4-20 mA: check the loop')
      return [r('Process value', a + ((I - 4) / 16) * (b - a), ''), r('Percent', ((I - 4) / 16) * 100, '%')]
    } },
  { group: 'Control', title: 'First-order response', tex: 'y(t) = K(1 - e^{-t/\\tau})', note: 'Unit step input.',
    fields: [f('K', 'Gain', 1), f('tau', 'Time constant (s)', 2), f('t', 'Time (s)', 2)],
    solve: ({ K, tau, t }) => [r('Output', K * (1 - Math.exp(-t / tau)), ''), r('Settling time (2%)', 4 * tau, 's')] },
  { group: 'Control', title: 'PID tuning (Ziegler-Nichols)', tex: 'K_p = 0.6K_u,\\; T_i = \\frac{T_u}{2},\\; T_d = \\frac{T_u}{8}', note: 'A starting point only. The test makes the loop oscillate: do it only where that is safe.',
    fields: [f('Ku', 'Ultimate gain Ku', 10), f('Tu', 'Oscillation period (s)', 2)],
    solve: ({ Ku, Tu }) => [r('Kp', 0.6 * Ku, ''), r('Ti', Tu / 2, 's'), r('Td', Tu / 8, 's')] },

  // Robotics and motion
  { group: 'Robotics', title: '2-link arm: position', tex: 'x = L_1c_1 + L_2c_{12},\\; y = L_1s_1 + L_2s_{12}', note: 'Forward kinematics, planar arm.', signed: true,
    fields: [f('L1', 'Link 1 (mm)', 200), f('L2', 'Link 2 (mm)', 150), f('a', 'Angle 1 (°)', 30), f('b', 'Angle 2 (°)', 45)],
    solve: ({ L1, L2, a, b }) => [r('x', L1 * Math.cos(rad(a)) + L2 * Math.cos(rad(a + b)), 'mm'), r('y', L1 * Math.sin(rad(a)) + L2 * Math.sin(rad(a + b)), 'mm')] },
  { group: 'Robotics', title: '2-link arm: angles', tex: '\\cos\\theta_2 = \\frac{x^2+y^2-L_1^2-L_2^2}{2L_1L_2}', note: 'Inverse kinematics. The other elbow position is also possible.', signed: true,
    fields: [f('L1', 'Link 1 (mm)', 200), f('L2', 'Link 2 (mm)', 150), f('x', 'Target x (mm)', 250), f('y', 'Target y (mm)', 150)],
    solve: ({ L1, L2, x, y }) => {
      const c = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2)
      if (!(Math.abs(c) <= 1)) throw new Error('The arm cannot reach this point')
      const b = Math.acos(c)
      const a = Math.atan2(y, x) - Math.atan2(L2 * Math.sin(b), L1 + L2 * Math.cos(b))
      return [r('Angle 1', deg(a), '°'), r('Angle 2', deg(b), '°')]
    } },
  { group: 'Robotics', title: 'Stepper motor steps', tex: 'N = \\frac{360}{\\theta_s}\\cdot\\frac{m}{l}', note: 'For setting up CNC and 3D printer axes.',
    fields: [f('s', 'Step angle (°)', 1.8), f('m', 'Microstepping', 16), f('l', 'Lead (mm/rev)', 8), f('v', 'Speed (mm/s)', 20)],
    solve: ({ s, m, l, v }) => {
      const perMm = ((360 / s) * m) / l
      return [r('Steps per mm', perMm, ''), r('Pulse rate', perMm * v, 'Hz')]
    } },
]
import { math } from './math'

type Fn = (x: number) => number
const M = math as unknown as Record<string, Fn>
const RAD = Math.PI / 180

// in DEG mode these replace the normal trig functions
export function degreeFunctions() {
  const scope: Record<string, unknown> = {}
  for (const name of ['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'cosec']) {
    // "30 deg" is already a unit, so only plain numbers are converted
    scope[name] = (x: number) => M[name](typeof x === 'number' ? x * RAD : x)
  }
  for (const name of ['asin', 'acos', 'atan']) {
    scope[name] = (x: number) => M[name](x) / RAD
  }
  return scope
}
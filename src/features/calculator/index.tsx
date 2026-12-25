import Rows from './Rows'
import type { Feature } from '../registry'
import Graph from './Graph'
import SidePanel from './SidePanel'

const box = 'rounded-lg border border-slate-700 bg-[#1a1d24] p-3'

function Calculator() {
  return (
    <div className="h-full flex flex-col md:flex-row gap-3 p-3">
      <div className="flex-1 flex flex-col gap-3 min-w-0">
        <section className={`${box} flex-1 min-h-40`}><section className={`${box} flex-1 min-h-40`}><Rows /></section></section>
        <section className={`${box} flex-1 min-h-60`}><Graph /></section>
      </div>
      <aside className={`${box} md:w-72`}><SidePanel /></aside>
    </div>
  )
}

const feature: Feature = { id: 'calculator', title: 'Calculator', order: 1, Screen: Calculator }

export default feature

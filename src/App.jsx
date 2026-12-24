import { useState } from 'react'
import useStored from './useStored'
import { DEFAULTS } from './data'
import { calcBill, unitsOf, rs } from './tariff'
import Schedule from './components/Schedule'
import Estimator from './components/Estimator'
import Savings from './components/Savings'
import BillReader from './components/BillReader'

const TABS = ['Load-shedding', 'Bill estimate', 'Bachat', 'Bill samjho']
const ICONS = ['🕒', '🧮', '💰', '📷']

export default function App() {
  const [tab, setTab] = useState(0)
  const [items, setItems] = useStored('bb-items', DEFAULTS)
  const [opts, setOpts] = useStored('bb-opts', { isProtected: false, load: 2, extra: 1.19 })
  const units = items.reduce((sum, a) => sum + unitsOf(a), 0)
  const bill = calcBill(units, opts)

  const sorted = items.map(a => [a.name, unitsOf(a)]).sort((a,b) => b[1] - a[1])
  const parts = [...sorted.slice(0,4), ['Baqi sab', sorted.slice(4).reduce((s,x) => s + x[1], 0)]]
    .filter(x => x[1] > 0)
  const colors = ['#ffc629','#4de1c1','#7c8cff','#ff7a90','#55607f']
  let at = 0
  const ring = parts.map(([,u], i) => `${colors[i]} ${at}% ${at += u / units * 100}%`).join(',')

  return (
    <div className="app">
      <aside>
        <h1>⚡ Bijli Buddy</h1>
        <nav>
          {TABS.map((t, i) => (
            <button key={t} aria-pressed={tab === i} onClick={() => setTab(i)}>
              <span aria-hidden="true">{ICONS[i]}</span>{t}
            </button>
          ))}
        </nav>
      </aside>
      <main>
        <header>
          <div className="stat big"><span>Is mahine ka andaza</span><b>{rs(bill.total)}</b></div>
          <div className="stat"><span>Units</span><b>{Math.round(units)}</b></div>
          <div className="stat"><span>Rozana kharcha</span><b>{rs(bill.total / 30)}</b></div>
        </header>
        {units > 0 && (
          <div className="usage">
            <div className="donut" style={{ background: `conic-gradient(${ring})` }} aria-hidden="true" />
            <div>
              <h2>Bijli kahan ja rahi hai</h2>
              {parts.map(([name,u], i) => (
                <p key={name + i}><i style={{ background: colors[i] }} />{name}<b>{Math.round(u / units * 100)}%</b></p>
              ))}
            </div>
          </div>
        )}
        {/* Schedule hidden rehta hai, unmount nahi, taake reminder chalta rahe */}
        <div hidden={tab !== 0}><Schedule /></div>
        {tab === 1 && <Estimator {...{ items, setItems, opts, setOpts, units, bill }} />}
        {tab === 2 && <Savings {...{ items, opts, bill }} />}
        <div hidden={tab !== 3}><BillReader /></div>
      </main>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import useStored from '../useStored'
import { AREAS } from '../data'

const toMin = t => Number(t.slice(0,2)) * 60 + Number(t.slice(3))
const DAY = 1440

export default function Schedule() {
  const [areas, setAreas] = useStored('bb-areas', AREAS)
  const [area, setArea] = useStored('bb-area', Object.keys(AREAS)[0])
  const [remind, setRemind] = useState(false)
  const [now, setNow] = useState(new Date())
  const [start, setStart] = useState('12:00')
  const [msg, setMsg] = useState('')
  const sent = useRef('')
  const slots = areas[area] || []
  const mins = now.getHours() * 60 + now.getMinutes()
  const active = slots.find(([s,h]) => (mins - toMin(s) + DAY) % DAY < h * 60)
  const next = slots
    .map(([s]) => ({ s, wait: (toMin(s) - mins + DAY) % DAY }))
    .sort((a,b) => a.wait - b.wait)[0]

  const left = active
    ? (toMin(active[0]) + active[1] * 60 - mins + DAY) % DAY
    : next?.wait
  const countdown = `${Math.floor(left / 60)}h ${Math.round(left % 60)}m`

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 20000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!remind || !next || next.wait > 15) return
    const key = area + next.s + now.toDateString()
    if (sent.current === key) return
    sent.current = key
    const text = `${area}: ${next.s} par bijli jayegi. Phone charge aur pani bhar lein.`
    setMsg(text)
    try { new Notification('Bijli Buddy', { body: text }) } catch {}
  }, [now, remind, next, area])

  async function toggle() {
    if (remind) return setRemind(false)
    if ('Notification' in window) await Notification.requestPermission()
    setRemind(true)
  }
  const update = list => setAreas({ ...areas, [area]: list })

  return (
    <section>
      <label>Area
        <select value={area} onChange={e => setArea(e.target.value)}>
          {Object.keys(areas).map(a => <option key={a}>{a}</option>)}
        </select>
      </label>
      <div className={active ? 'status off' : 'status'}>
        <span>{active ? 'Load-shedding jari hai, bijli wapas aane mein' : next ? `Agli load-shedding ${next.s} par` : 'Koi slot nahi'}</span>
        {next && <b>{countdown}</b>}
      </div>
      <div className="day" aria-hidden="true">
        {slots.flatMap(([s,h], i) => {
          const from = toMin(s), end = from + h * 60
          const parts = end > DAY ? [[from, DAY], [0, end - DAY]] : [[from, end]]
          return parts.map(([a,b], j) =>
            <span key={`${i}-${j}`} style={{ left: `${a/14.4}%`, width: `${(b-a)/14.4}%` }} />)
        })}
        <i style={{ left: `${mins/14.4}%` }} />
      </div>
      <div className="scale"><span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>12am</span></div>
      <ul>
        {slots.map(([s,h], i) => (
          <li key={i}>{s} se {h} ghanta
            <button onClick={() => update(slots.filter((_, x) => x !== i))}>Hatao</button>
          </li>
        ))}
      </ul>
      <div className="row">
        <input type="time" aria-label="Naya slot" value={start} onChange={e => setStart(e.target.value)} />
        <button onClick={() => start && update([...slots, [start, 1]])}>1 ghante ka slot add karo</button>
        <button className="main" onClick={toggle}>{remind ? 'Reminder band karo' : 'Reminder on karo'}</button>
      </div>
      {msg && <p className="alert" role="status">{msg}</p>}
      <small>Ye sample timings hain. KE app ya bill se apna asli schedule dal dein. Reminder 15 minute pehle aata hai, jab tak ye tab khula ho.</small>
    </section>
  )
}

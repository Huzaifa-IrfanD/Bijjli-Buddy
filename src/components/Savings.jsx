import { calcBill, unitsOf, rs } from '../tariff'

function ideas(a) {
  const n = a.name.toLowerCase(), out = []
  const less = h => ({ ...a, hours: Math.max(0, a.hours - h) })
  if (n.includes('fan') && a.watts > 50) out.push(['Inverter/DC fan lagayein (35W)', { ...a, watts: 35 }])
  if (n.includes('bulb') && a.watts > 20) out.push(['LED bulb lagayein (12W)', { ...a, watts: 12 }])
  if (/\bac\b/.test(n)) {
    out.push(['AC roz 1 ghanta kam chalayein', less(1)])
    if (n.includes('non-inverter')) out.push(['Inverter AC lein (takreeban 30% bachat)', { ...a, watts: a.watts * 0.7 }])
  }
  if (n.includes('tv')) out.push(['TV roz 1 ghanta kam', less(1)])
  if (n.includes('iron')) out.push(['Kapre ek saath press karein', { ...a, hours: a.hours * 0.7 }])
  if (n.includes('pump')) out.push(['Tanki overflow rokein (pump 25% kam)', { ...a, hours: a.hours * 0.75 }])
  return out
}

export default function Savings({ items, opts, bill }) {
  const total = items.reduce((s, a) => s + unitsOf(a), 0)
  // Poora bill dobara calculate hota hai, is liye slab girne ka faida bhi shamil hai
  const list = items.flatMap(a => ideas(a).map(([text, changed]) => ({
    key: a.id + text, text, name: a.name,
    save: bill.total - calcBill(total - unitsOf(a) + unitsOf(changed), opts).total,
  }))).filter(x => x.save > 1).sort((a,b) => b.save - a.save)

  return (
    <section>
      <h2>Sab se zyada bachat wale badlao</h2>
      {!list.length && <p>Appliances add karein, phir yahan mashware aayenge.</p>}
      <ol>
        {list.map(x => (
          <li key={x.key}>
            <span><b>{x.text}</b><br /><small>{x.name}</small></span>
            <strong>{rs(x.save)}/mahina</strong>
            <meter min="0" max={list[0].save} value={x.save} />
          </li>
        ))}
      </ol>
      <small>Har bachat akeli gini gayi hai, sab ko jama na karein. Naye appliance ki qeemat shamil nahi.</small>
    </section>
  )
}

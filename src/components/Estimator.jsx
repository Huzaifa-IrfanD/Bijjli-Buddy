import { unitsOf, rs } from '../tariff'

export default function Estimator({ items, setItems, opts, setOpts, units, bill }) {
  const edit = (id, key, val) =>
    setItems(items.map(a => a.id === id ? { ...a, [key]: val } : a))
  const num = v => Math.max(0, Number(v) || 0)
  const add = () => setItems([...items, { id: Date.now(), name: 'Naya appliance', watts: 100, qty: 1, hours: 1, duty: 1 }])

  return (
    <section>
      <h2>Ghar ke appliances</h2>
      {items.map(a => (
        <div className="item" key={a.id}>
          <input aria-label="Naam" value={a.name} onChange={e => edit(a.id, 'name', e.target.value)} />
          {[['watts','Watt'],['qty','Tadaad'],['hours','Ghante/din']].map(([k, label]) => (
            <label key={k}>{label}
              <input type="number" min="0" max={k === 'hours' ? 24 : undefined} value={a[k]}
                onChange={e => edit(a.id, k, k === 'hours' ? Math.min(24, num(e.target.value)) : num(e.target.value))} />
            </label>
          ))}
          <span>{Math.round(unitsOf(a))} units</span>
          <button aria-label={`${a.name} hatao`} onClick={() => setItems(items.filter(x => x.id !== a.id))}>✕</button>
        </div>
      ))}
      <button onClick={add}>Appliance add karo</button>

      <h2>Connection</h2>
      <div className="row">
        <label>Sanctioned load (kW)
          <input type="number" min="1" value={opts.load} onChange={e => setOpts({ ...opts, load: num(e.target.value) })} />
        </label>
        <label>Extra Rs/unit (adjustments)
          <input type="number" step="0.01" value={opts.extra} onChange={e => setOpts({ ...opts, extra: Number(e.target.value) })} />
        </label>
        <label><input type="checkbox" checked={opts.isProtected}
          onChange={e => setOpts({ ...opts, isProtected: e.target.checked })} /> Protected consumer</label>
      </div>

      <dl>
        {[['Bijli', bill.energy], ['Fixed charges', bill.fixed], ['Adjustments', bill.extras],
          ['GST 18%', bill.tax], ['Municipal charge', bill.muct], ['Total', bill.total]].map(([k, v]) =>
          <div key={k}><dt>{k}</dt><dd>{rs(v)}</dd></div>)}
      </dl>
      <small>{Math.round(units)} units ka andaza hai, official bill nahi. Fuel adjustment aur baqi surcharges alag ho sakte hain.</small>
    </section>
  )
}

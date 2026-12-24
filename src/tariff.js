// Base rates 2026 (Rs/unit). Apne bill se verify karein, rates badalte rehte hain.
// [upto units, rate, fixed Rs per kW]
const UNPROTECTED = [[100,22.44,275],[200,28.91,300],[300,33.10,350],[400,37.99,400],
  [500,40.22,500],[600,41.62,675],[700,42.76,675],[Infinity,47.20,675]]
// Karachi municipal charge (MUCT): [upto units, Rs]
const MUCT = [[100,0],[200,20],[300,40],[400,100],[500,125],[600,150],[700,175],[Infinity,300]]
const GST = 0.18

export const unitsOf = a => (a.watts * a.qty * a.hours * a.duty * 30) / 1000

export function calcBill(units, { isProtected, load, extra }) {
  if (units <= 0) return { total: 0, energy: 0, fixed: 0, extras: 0, tax: 0, muct: 0 }
  let energy, fixedRate
  if (isProtected && units <= 200) {
    energy = Math.min(units,100) * 10.54 + Math.max(units-100,0) * 13.01
    fixedRate = units <= 100 ? 200 : 300
  } else {
    // Assumption: saare units us slab ke rate par jahan aap pohanchte hain
    const [, rate, fixed] = UNPROTECTED.find(s => units <= s[0])
    energy = units * rate
    fixedRate = fixed
  }
  const fixed = fixedRate * load
  const extras = units * extra
  const tax = (energy + fixed + extras) * GST
  const muct = MUCT.find(s => units <= s[0])[1]
  return { energy, fixed, extras, tax, muct, total: energy + fixed + extras + tax + muct }
}
export const rs = n => 'Rs ' + Math.round(n).toLocaleString('en-PK')

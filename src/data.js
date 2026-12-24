// SAMPLE timings: asli K-Electric schedule nahi. Start = "HH:MM", hours = duration
export const AREAS = {
  'Gulshan-e-Iqbal': [['09:00',1],['17:00',1]],
  'North Karachi': [['06:00',2],['14:00',2],['22:00',1]],
  'Korangi': [['03:00',2],['11:00',2],['19:00',2]],
  'Orangi': [['02:00',3],['13:00',3],['20:00',2]],
}
// [name, watts, qty, hours/day, duty cycle]
export const DEFAULTS = [
  ['Ceiling fan',80,4,14,1], ['LED bulb',12,8,6,1], ['Old bulb',60,2,5,1],
  ['Fridge',200,1,24,0.4], ['AC 1.5 ton (non-inverter)',1800,1,4,0.7],
  ['TV',90,1,5,1], ['Iron',1000,1,0.5,0.6], ['Water pump',750,1,1,1],
].map(([name,watts,qty,hours,duty], id) => ({ id, name, watts, qty, hours, duty }))

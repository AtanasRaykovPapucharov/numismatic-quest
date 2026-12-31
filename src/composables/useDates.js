const pad = (n) => String(n).padStart(2, '0')
/** Local calendar date, never toISOString(): that one would shift the day near midnight. */
export const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parseDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const daysBetween = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 864e5)
export const dayNumber = () => Math.floor(parseDay(today()).getTime() / 864e5 + 0.5)

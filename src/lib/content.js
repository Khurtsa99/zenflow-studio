// "2019 | CrossFit Level 1" мөрүүдийг массив болгоно
export function parseCerts(text) {
  return String(text || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [y, ...rest] = l.split('|')
    return rest.length ? { year: y.trim(), title: rest.join('|').trim() } : { year: '', title: l }
  })
}
export const parseGallery = (text) => String(text || '').split('\n').map((l) => l.trim()).filter(Boolean)

const MONTHS = ['1-р', '2-р', '3-р', '4-р', '5-р', '6-р', '7-р', '8-р', '9-р', '10-р', '11-р', '12-р']
export function eventParts(date) {
  const [y, m, d] = String(date).split('-').map(Number)
  return { y, m, d, day: String(d).padStart(2, '0'), ym: `${y}.${String(m).padStart(2, '0')}`, long: `${y} оны ${MONTHS[m - 1]} сарын ${d}` }
}

// Ангийг календарьт (Google, Apple, Outlook) нэмэх .ics файл үүсгэнэ
const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const esc = (t = '') => String(t).replace(/[\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n')

export function downloadIcs({ id, title, startsAt, durationMin = 60, description = '', location = 'ZenFlow Studio' }) {
  const start = new Date(startsAt)
  const end = new Date(start.getTime() + durationMin * 60000)
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ZenFlow Studio//MN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:zenflow-${id}@zenflow.studio`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(description)}`,
    `LOCATION:${esc(location)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT1H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Анги эхлэхэд 1 цаг үлдлээ',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `zenflow-${id}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

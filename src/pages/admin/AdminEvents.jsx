import AdminCrud from '../../components/AdminCrud'

const fields = [
  { name: 'title', label: 'Гарчиг', type: 'text', required: true, maxLength: 120 },
  { name: 'category', label: 'Төрөл', type: 'select', required: true, default: 'Арга хэмжээ', options: ['Арга хэмжээ', 'Марафон', 'Тэмцээн', 'Өдөрлөг', 'Баяр', 'Семинар'].map((v) => ({ value: v, label: v })) },
  { name: 'event_date', label: 'Огноо', type: 'date', required: true },
  { name: 'location', label: 'Байршил', type: 'text', maxLength: 120 },
  { name: 'description', label: 'Тайлбар', type: 'textarea', maxLength: 800 },
  { name: 'cover_url', label: 'Нүүр зураг', type: 'image' },
  { name: 'gallery', label: 'Цомгийн зургийн линк (мөр бүрт нэг)', type: 'textarea', maxLength: 2000 },
]
const columns = [
  { label: 'Зураг', render: (r) => (r.cover_url ? <img src={r.cover_url} alt="" className="h-10 w-14 rounded-lg object-cover" /> : <div className="h-10 w-14 rounded-lg bg-ink-200" />) },
  { label: 'Гарчиг', key: 'title' },
  { label: 'Төрөл', key: 'category' },
  { label: 'Огноо', key: 'event_date' },
]
const order = { column: 'event_date', ascending: false }

export default function AdminEvents() {
  return <AdminCrud table="events" title="Арга хэмжээ" singular="Арга хэмжээ" fields={fields} columns={columns} searchKey="title" orderBy={order} />
}

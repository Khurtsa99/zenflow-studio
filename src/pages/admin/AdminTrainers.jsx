import AdminCrud from '../../components/AdminCrud'

// fields, columns-ийг модулийн түвшинд тодорхойлно (render бүрт шинээр үүсэхээс сэргийлнэ)
const fields = [
  { name: 'name', label: 'Нэр', type: 'text', required: true, maxLength: 80 },
  { name: 'specialty', label: 'Мэргэжлийн чиглэл', type: 'text', maxLength: 80 },
  { name: 'title', label: 'Албан тушаал / цол', type: 'text', maxLength: 80 },
  { name: 'experience_years', label: 'Туршлага (жил)', type: 'number', min: 0, max: 60 },
  { name: 'email', label: 'Имэйл', type: 'text', maxLength: 120 },
  { name: 'bio', label: 'Танилцуулга', type: 'textarea', maxLength: 600 },
  { name: 'certifications', label: 'Сертификат, боловсрол (мөр бүрт: он | нэр)', type: 'textarea', maxLength: 800 },
  { name: 'user_id', label: 'Холбох хэрэглэгч (багшийн эрхээр нэвтрэх)', type: 'relation', relation: { table: 'profiles', label: 'email', uuid: true } },
  { name: 'photo_url', label: 'Зураг', type: 'image' },
]

const columns = [
  { label: 'Зураг', render: (r) => (r.photo_url ? <img src={r.photo_url} alt={r.name} className="h-10 w-10 rounded-full object-cover" /> : <div className="h-10 w-10 rounded-full bg-ink-200" />) },
  { label: 'Нэр', key: 'name' },
  { label: 'Чиглэл', key: 'specialty' },
  { label: 'Цол', key: 'title' },
]

export default function AdminTrainers() {
  return <AdminCrud table="trainers" title="Дасгалжуулагчид" singular="Дасгалжуулагч" fields={fields} columns={columns} searchKey="name" />
}

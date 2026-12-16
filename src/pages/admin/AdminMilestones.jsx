import AdminCrud from '../../components/AdminCrud'

const fields = [
  { name: 'year', label: 'Он', type: 'number', required: true, min: 1990, max: 2100 },
  { name: 'title', label: 'Гарчиг', type: 'text', required: true, maxLength: 120 },
  { name: 'description', label: 'Тайлбар', type: 'textarea', maxLength: 500 },
]
const columns = [
  { label: 'Он', key: 'year' },
  { label: 'Гарчиг', key: 'title' },
]
const order = { column: 'year', ascending: false }

export default function AdminMilestones() {
  return <AdminCrud table="club_milestones" title="Клубын түүх" singular="Үе шат" fields={fields} columns={columns} searchKey="title" orderBy={order} />
}

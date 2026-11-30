import { Bell, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api, STUDENT_ID } from '../api'

export default function TopBar() {
  const [student, setStudent] = useState(null)

  useEffect(() => {
    api.getStudent(STUDENT_ID).then(setStudent).catch(() => {})
  }, [])

  const initials = student?.name
    ? student.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '…'

  return (
    <header style={styles.bar}>
      <div style={styles.search}>
        <Search size={15} color="var(--text-light)" />
        <input style={styles.input} placeholder="Search skills, roles, companies…" />
      </div>
      <div style={styles.right}>
        <button style={styles.iconBtn}>
          <Bell size={18} color="var(--text-muted)" />
          <span style={styles.dot} />
        </button>
        <div style={styles.avatar}><span>{initials}</span></div>
        <div>
          <p style={styles.name}>{student?.name ?? 'Loading…'}</p>
          <p style={styles.role}>{student?.branch ?? ''} — {student?.grad_year ? `Class of ${student.grad_year}` : ''}</p>
        </div>
      </div>
    </header>
  )
}

const styles = {
  bar: {
    height: 'var(--topbar-height)',
    background: 'var(--surface)',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 32px',
    position: 'sticky',
    top: 0,
    zIndex: 50,
  },
  search: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: 8, padding: '7px 14px', width: 300,
  },
  input: { border: 'none', background: 'transparent', outline: 'none', fontSize: 13.5, color: 'var(--text)', width: '100%' },
  right: { display: 'flex', alignItems: 'center', gap: 14 },
  iconBtn: { position: 'relative', padding: 6, borderRadius: 8, background: 'var(--surface-2)', border: '1px solid var(--border)' },
  dot: { position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: '50%', background: '#7c3aed', border: '1.5px solid #fff' },
  avatar: {
    width: 36, height: 36, borderRadius: '50%',
    background: 'linear-gradient(135deg, #7c3aed, #2d5282)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff', fontWeight: 700, fontSize: 13,
  },
  name: { fontSize: 13.5, fontWeight: 600 },
  role: { fontSize: 12, color: 'var(--text-muted)' },
}

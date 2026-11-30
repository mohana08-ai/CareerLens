import { useState } from 'react'
import { User, Mail, Phone, GraduationCap, Edit2, Check, X } from 'lucide-react'
import { api, STUDENT_ID } from '../api'
import { useFetch } from '../hooks/useFetch'
import { LoadingState, ErrorState } from '../components/States'

export default function Profile() {
  const { data: student, loading, error, refetch } = useFetch(() => api.getStudent(STUDENT_ID))
  const { data: skills,  loading: sl, refetch: refetchSkills } = useFetch(() => api.getSkills(STUDENT_ID))

  const [editing, setEditing]   = useState(false)
  const [form,    setForm]      = useState({})
  const [newSkill, setNewSkill] = useState('')
  const [saving,   setSaving]   = useState(false)

  if (loading || sl) return <LoadingState />
  if (error)         return <ErrorState message={error} />

  const initials = student.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  function startEdit() {
    setForm({ name: student.name, phone: student.phone, college: student.college, branch: student.branch, cgpa: student.cgpa, grad_year: student.grad_year })
    setEditing(true)
  }

  async function saveEdit() {
    setSaving(true)
    await api.updateStudent(STUDENT_ID, form)
    await refetch()
    setEditing(false)
    setSaving(false)
  }

  async function handleAddSkill() {
    if (!newSkill.trim()) return
    await api.addSkill(STUDENT_ID, { name: newSkill.trim(), proficiency: 60 })
    setNewSkill('')
    refetchSkills()
  }

  async function handleDeleteSkill(sid) {
    await api.deleteSkill(STUDENT_ID, sid)
    refetchSkills()
  }

  return (
    <div>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Manage your academic and personal information.</p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <p className="card-title" style={{ marginBottom: 0 }}>Personal Info</p>
              {editing ? (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: 13 }} onClick={saveEdit} disabled={saving}>
                    <Check size={13} /> {saving ? 'Saving…' : 'Save'}
                  </button>
                  <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 13 }} onClick={() => setEditing(false)}>
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 13 }} onClick={startEdit}>
                  <Edit2 size={13} /> Edit
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <div style={avatarStyle}>{initials}</div>
              <div>
                <p style={{ fontWeight: 700, fontSize: 17 }}>{student.name}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{student.branch} — Class of {student.grad_year}</p>
                <span className="badge badge-accent" style={{ marginTop: 6 }}>Active</span>
              </div>
            </div>

            {editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { key: 'name',      label: 'Full Name',   type: 'text'   },
                  { key: 'phone',     label: 'Phone',       type: 'text'   },
                  { key: 'college',   label: 'College',     type: 'text'   },
                  { key: 'branch',    label: 'Branch',      type: 'text'   },
                  { key: 'cgpa',      label: 'CGPA',        type: 'number' },
                  { key: 'grad_year', label: 'Grad Year',   type: 'number' },
                ].map(({ key, label, type }) => (
                  <div key={key}>
                    <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>{label}</label>
                    <input
                      type={type}
                      value={form[key] ?? ''}
                      onChange={e => setForm(f => ({ ...f, [key]: type === 'number' ? +e.target.value : e.target.value }))}
                      style={{ width: '100%', padding: '7px 10px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13.5, outline: 'none' }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <>
                {[
                  { icon: Mail,          label: student.email },
                  { icon: Phone,         label: student.phone },
                  { icon: GraduationCap, label: `${student.college} — CGPA ${student.cgpa}` },
                  { icon: User,          label: `Graduation: ${student.grad_year}` },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} style={infoRow}>
                    <Icon size={15} color="var(--accent)" />
                    <span style={{ fontSize: 13.5 }}>{label}</span>
                  </div>
                ))}
              </>
            )}
          </div>

          <div className="card">
            <p className="card-title">Skills</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {skills?.map(s => (
                <span key={s.id} className="badge badge-accent" style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 5 }}>
                  {s.name}
                  <button onClick={() => handleDeleteSkill(s.id)} style={{ lineHeight: 0 }}>
                    <X size={11} color="var(--accent)" />
                  </button>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddSkill()}
                placeholder="Add a skill…"
                style={{ flex: 1, padding: '7px 10px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13.5, outline: 'none' }}
              />
              <button className="btn btn-primary" style={{ padding: '7px 14px' }} onClick={handleAddSkill}>Add</button>
            </div>
          </div>
        </div>

        <div className="card">
          <p className="card-title">Education & Experience</p>
          {[
            { title: `${student.branch} — ${student.college}`, sub: student.college,  period: `2022 – ${student.grad_year}`, badge: 'badge-accent',   badgeText: 'Current'   },
            { title: 'SDE Intern',                              sub: 'Flipkart',       period: 'May – Jul 2024',              badge: 'badge-success',  badgeText: 'Completed' },
            { title: 'Research Intern',                         sub: 'DRDO',           period: 'Dec 2023 – Jan 2024',         badge: 'badge-success',  badgeText: 'Completed' },
          ].map(({ title, sub, period, badge, badgeText }) => (
            <div key={title} style={timelineItem}>
              <div style={timelineDot} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>{title}</p>
                  <span className={`badge ${badge}`}>{badgeText}</span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>{sub}</p>
                <p style={{ color: 'var(--text-light)', fontSize: 12, marginTop: 2 }}>{period}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const avatarStyle = {
  width: 60, height: 60, borderRadius: '50%',
  background: 'linear-gradient(135deg, #7c3aed, #2d5282)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: '#fff', fontWeight: 700, fontSize: 20, flexShrink: 0,
}
const infoRow = { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }
const timelineItem = { display: 'flex', gap: 14, paddingBottom: 20, borderLeft: '2px solid var(--border)', paddingLeft: 16, marginLeft: 6, position: 'relative' }
const timelineDot  = { position: 'absolute', left: -7, top: 4, width: 12, height: 12, borderRadius: '50%', background: 'var(--accent)', border: '2px solid var(--surface)' }

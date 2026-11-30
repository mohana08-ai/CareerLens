import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Target, Building2, CheckCircle, Plus, X, Loader2 } from 'lucide-react'
import { api, STUDENT_ID } from '../api'
import { useFetch } from '../hooks/useFetch'
import { LoadingState, ErrorState } from '../components/States'

const ROLE_OPTIONS = [
  { title: 'Software Development Engineer', skills: ['DSA', 'System Design', 'OOP'] },
  { title: 'Data Engineer',                 skills: ['SQL', 'Spark', 'Python', 'ETL'] },
  { title: 'ML Engineer',                   skills: ['Python', 'ML', 'Deep Learning'] },
  { title: 'Frontend Engineer',             skills: ['React', 'TypeScript', 'CSS'] },
  { title: 'Backend Engineer',              skills: ['Python', 'SQL', 'Docker', 'REST APIs'] },
]

function matchColor(m) {
  if (m >= 80) return 'var(--success)'
  if (m >= 55) return 'var(--warning)'
  return 'var(--danger)'
}

function matchBadge(m) {
  if (m >= 80) return 'badge-success'
  if (m >= 55) return 'badge-warning'
  return 'badge-danger'
}

export default function TargetRoles() {
  const navigate = useNavigate()
  const { data: targets, loading, error, refetch } = useFetch(() => api.getTargets(STUDENT_ID))
  const [showForm,   setShowForm]   = useState(false)
  const [newCompany, setNewCompany] = useState('')
  const [newRole,    setNewRole]    = useState('Software Development Engineer')
  const [saving,     setSaving]     = useState(false)

  if (loading) return <LoadingState />
  if (error)   return <ErrorState message={error} />

  const primary = targets.find(t => t.is_primary)

  async function handleAdd() {
    if (!newCompany.trim()) return
    setSaving(true)
    await api.addTarget(STUDENT_ID, { company: newCompany.trim(), role: newRole, is_primary: targets.length === 0 })
    setNewCompany('')
    setShowForm(false)
    setSaving(false)
    refetch()
  }

  async function handleSetPrimary(tid) {
    await api.setPrimary(STUDENT_ID, tid)
    refetch()
  }

  async function handleDelete(tid) {
    await api.deleteTarget(STUDENT_ID, tid)
    refetch()
  }

  return (
    <div>
      <div className="page-header">
        <h1>Target Roles & Companies</h1>
        <p>Set your dream companies and job roles to get a tailored readiness plan.</p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <p className="card-title">Target Companies</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {targets.length === 0 && (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>
                No targets added yet. Add your first company below.
              </p>
            )}
            {targets.map(({ id, company, role, is_primary, match_pct }) => (
              <div
                key={id}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 14px', borderRadius: 8, transition: 'all 0.15s',
                  border: `1.5px solid ${is_primary ? 'var(--accent)' : 'var(--border)'}`,
                  background: is_primary ? 'var(--accent-soft)' : 'var(--surface)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', flex: 1 }} onClick={() => handleSetPrimary(id)}>
                  {is_primary
                    ? <CheckCircle size={16} color="var(--accent)" />
                    : <Building2   size={16} color="var(--text-muted)" />
                  }
                  <div>
                    <p style={{ fontWeight: 600, fontSize: 14 }}>{company}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>{role}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontWeight: 700, color: matchColor(match_pct), fontSize: 14 }}>{match_pct}%</p>
                    <span className={`badge ${matchBadge(match_pct)}`} style={{ fontSize: 11 }}>match</span>
                  </div>
                  {is_primary && <span className="badge badge-accent" style={{ fontSize: 11 }}>Primary</span>}
                  <button onClick={e => { e.stopPropagation(); handleDelete(id) }}>
                    <X size={14} color="var(--text-muted)" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {showForm ? (
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input
                value={newCompany}
                onChange={e => setNewCompany(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
                placeholder="Company name (e.g. Google)"
                style={{ padding: '7px 10px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13.5, outline: 'none' }}
              />
              <select
                value={newRole}
                onChange={e => setNewRole(e.target.value)}
                style={{ padding: '7px 10px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13.5, outline: 'none' }}
              >
                {ROLE_OPTIONS.map(r => <option key={r.title}>{r.title}</option>)}
              </select>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleAdd} disabled={saving}>
                  {saving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : 'Add Target'}
                </button>
                <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            <button className="btn btn-outline" style={{ marginTop: 14, width: '100%', justifyContent: 'center' }} onClick={() => setShowForm(true)}>
              <Plus size={15} /> Add Company
            </button>
          )}
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>

        <div className="card">
          <p className="card-title">Job Role Reference</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {ROLE_OPTIONS.map(({ title, skills }) => {
              const isActive = primary?.role === title
              return (
                <div key={title} style={{ padding: '14px 16px', borderRadius: 8, border: `1.5px solid ${isActive ? 'var(--accent)' : 'var(--border)'}`, background: isActive ? 'var(--accent-soft)' : 'var(--surface-2)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <p style={{ fontWeight: 600, fontSize: 14 }}>{title}</p>
                    {isActive && <span className="badge badge-accent">Active Target</span>}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {skills.map(s => (
                      <span key={s} style={{ fontSize: 12, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 6, padding: '2px 8px' }}>{s}</span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {primary && (
            <div style={{ marginTop: 20, padding: '14px 16px', background: 'var(--surface-2)', borderRadius: 8 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <Target size={15} color="var(--accent)" />
                <p style={{ fontWeight: 600, fontSize: 13 }}>Current Primary Target</p>
              </div>
              <p style={{ fontSize: 13.5 }}>{primary.role} at <strong>{primary.company}</strong></p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                <div className="progress-bar" style={{ flex: 1 }}>
                  <div className="progress-fill" style={{ width: `${primary.match_pct}%`, background: matchColor(primary.match_pct) }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: matchColor(primary.match_pct) }}>{primary.match_pct}%</span>
              </div>
              <button
                className="btn btn-primary"
                style={{ marginTop: 14, width: '100%', justifyContent: 'center' }}
                onClick={() => navigate('/roadmap')}
              >
                View Roadmap for This Target →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

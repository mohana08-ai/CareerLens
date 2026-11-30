import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { CheckCircle, XCircle, AlertCircle, Zap, TrendingUp } from 'lucide-react'
import { api, STUDENT_ID } from '../api'
import { useFetch } from '../hooks/useFetch'
import { LoadingState, ErrorState } from '../components/States'

const statusConfig = {
  met:     { icon: CheckCircle, color: 'var(--success)', badge: 'badge-success', label: 'Met'     },
  partial: { icon: AlertCircle, color: 'var(--warning)', badge: 'badge-warning', label: 'Partial' },
  missing: { icon: XCircle,     color: 'var(--danger)',  badge: 'badge-danger',  label: 'Missing' },
}

export default function SkillGap() {
  const { data, loading, error }           = useFetch(() => api.getSkillGap(STUDENT_ID))
  const { data: aiData, loading: aiLoading } = useFetch(() => api.getRecommendations(STUDENT_ID))

  if (loading) return <LoadingState />
  if (error)   return <ErrorState message={error} />

  const { target_role, target_company, gaps, met, partial, missing } = data

  return (
    <div>
      <div className="page-header">
        <h1>Skill Gap Analysis</h1>
        <p>Comparing your current skills against {target_role} at {target_company} requirements.</p>
      </div>

      {/* ── Existing summary cards ── */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        {[
          { label: 'Skills Met',     count: met,     badge: 'badge-success' },
          { label: 'Partial Match',  count: partial, badge: 'badge-warning' },
          { label: 'Skills Missing', count: missing, badge: 'badge-danger'  },
        ].map(({ label, count, badge }) => (
          <div className="card" key={label} style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 36, fontWeight: 800 }}>{count}</p>
            <span className={`badge ${badge}`} style={{ marginTop: 6 }}>{label}</span>
          </div>
        ))}
      </div>

      {/* ── Existing chart + breakdown ── */}
      <div className="grid-2" style={{ alignItems: 'start', marginBottom: 24 }}>
        <div className="card">
          <p className="card-title">Required vs Current Skills</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={gaps} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="skill" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="required" fill="#1e3a5f" radius={[4, 4, 0, 0]} name="Required" />
              <Bar dataKey="current"  fill="#7c3aed" radius={[4, 4, 0, 0]} name="Current"  />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <p className="card-title">Skill-by-Skill Breakdown</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {gaps.map(({ skill, required, current, status }) => {
              const { icon: Icon, color, badge, label } = statusConfig[status]
              const gap = required - current
              return (
                <div key={skill} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon size={15} color={color} />
                    <span style={{ fontSize: 13.5 }}>{skill}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {gap > 0 && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>-{gap}pts</span>}
                    <span className={`badge ${badge}`}>{label}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Adaption AI Insights card (additive) ── */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Zap size={16} color="var(--accent)" />
          <p className="card-title" style={{ marginBottom: 0 }}>AI Insights — Powered by Adaption Dataset</p>
          {aiData?.dataset_powered && (
            <span className="badge badge-accent" style={{ marginLeft: 'auto' }}>
              {aiData.matched_count} dataset examples
            </span>
          )}
        </div>

        {aiLoading && (
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Loading AI insights…</p>
        )}

        {!aiLoading && aiData && !aiData.dataset_powered && (
          <div style={{ padding: '12px 16px', background: 'var(--surface-2)', borderRadius: 8 }}>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{aiData.message}</p>
          </div>
        )}

        {!aiLoading && aiData?.dataset_powered && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Skills the dataset says are important for this role */}
            <div>
              <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <TrendingUp size={14} color="var(--accent)" />
                Skills to prioritise for {aiData.target_role}
              </p>
              {aiData.skill_insights.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>All key skills already in your profile.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {aiData.skill_insights.map(({ skill, mentions }) => (
                    <div key={skill} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 12px', background: 'var(--surface-2)', borderRadius: 8 }}>
                      <span style={{ fontSize: 13.5 }}>{skill}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        mentioned in {mentions} example{mentions !== 1 ? 's' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sample dataset examples */}
            <div>
              <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>Dataset Examples</p>
              {aiData.sample_examples.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No sample examples available.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {aiData.sample_examples.map(({ instruction, output }, i) => (
                    <div key={i} style={{ padding: '10px 14px', background: 'var(--surface-2)', borderRadius: 8, borderLeft: '3px solid var(--accent)' }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', marginBottom: 4 }}>Q: {instruction}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{output}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

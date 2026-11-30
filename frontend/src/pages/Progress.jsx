import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { CheckCircle, Circle, Award } from 'lucide-react'
import { api, STUDENT_ID } from '../api'
import { useFetch } from '../hooks/useFetch'
import { LoadingState, ErrorState } from '../components/States'

export default function Progress() {
  const { data: milestonesData, loading: ml, error: me } = useFetch(() => api.getMilestones(STUDENT_ID))
  const { data: weekly,         loading: wl, error: we } = useFetch(() => api.getWeeklyScores(STUDENT_ID))

  // Optimistic local state for milestones
  const [localMilestones, setLocalMilestones] = useState(null)

  if (ml || wl) return <LoadingState />
  if (me || we) return <ErrorState message={me || we} />

  const milestones = localMilestones ?? milestonesData
  const done       = milestones.filter(m => m.is_done).length
  const scores     = weekly.map(w => ({ week: w.week_label, score: w.score }))
  const firstScore = scores[0]?.score ?? 0
  const lastScore  = scores[scores.length - 1]?.score ?? 0

  const stats = [
    { label: 'Weeks Active',    value: `${scores.length}` },
    { label: 'Score Gained',    value: `+${lastScore - firstScore} pts` },
    { label: 'Tasks Completed', value: `${done} / ${milestones.length}` },
    { label: 'Current Score',   value: `${lastScore} / 100` },
  ]

  async function toggleMilestone(id) {
    // Optimistic update — flip locally first
    setLocalMilestones(prev =>
      (prev ?? milestonesData).map(m => m.id === id ? { ...m, is_done: !m.is_done } : m)
    )
    try {
      const updated = await api.toggleMilestone(STUDENT_ID, id)
      // Sync with server response
      setLocalMilestones(prev =>
        (prev ?? milestonesData).map(m => m.id === id ? updated : m)
      )
    } catch {
      // Revert on failure
      setLocalMilestones(prev =>
        (prev ?? milestonesData).map(m => m.id === id ? { ...m, is_done: !m.is_done } : m)
      )
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Progress Tracking</h1>
        <p>Monitor your improvement over time and celebrate milestones.</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        {stats.map(({ label, value }) => (
          <div className="card" key={label} style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 26, fontWeight: 800, color: 'var(--accent)' }}>{value}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{label}</p>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <p className="card-title">Career Score Over Time</p>
          {scores.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-muted)', padding: '20px 0' }}>No weekly scores recorded yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={scores} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <YAxis domain={[40, 100]} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }} />
                <Line type="monotone" dataKey="score" stroke="#7c3aed" strokeWidth={2.5} dot={{ fill: '#7c3aed', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <p className="card-title" style={{ marginBottom: 0 }}>Milestones</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Award size={15} color="var(--accent)" />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}>{done}/{milestones.length} achieved</span>
            </div>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>Click a milestone to toggle completion.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {milestones.map(({ id, title, is_done, target_date }) => (
              <div
                key={id}
                onClick={() => toggleMilestone(id)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 0', borderBottom: '1px solid var(--border)',
                  cursor: 'pointer', transition: 'opacity 0.1s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {is_done
                    ? <CheckCircle size={15} color="var(--success)" />
                    : <Circle      size={15} color="var(--text-light)" />
                  }
                  <span style={{
                    fontSize: 13.5,
                    color: is_done ? 'var(--text)' : 'var(--text-muted)',
                    textDecoration: is_done ? 'none' : 'none',
                  }}>
                    {title}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {is_done && <span className="badge badge-success" style={{ fontSize: 11 }}>Done</span>}
                  <span style={{ fontSize: 12, color: 'var(--text-light)' }}>{target_date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

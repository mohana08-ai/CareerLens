import { useState } from 'react'
import { CheckCircle, Circle, Clock, ExternalLink, Zap, Lightbulb } from 'lucide-react'
import { api, STUDENT_ID } from '../api'
import { useFetch } from '../hooks/useFetch'
import { LoadingState, ErrorState } from '../components/States'

const statusStyle = {
  completed: { color: 'var(--success)',    badge: 'badge-success', label: 'Completed'   },
  active:    { color: 'var(--accent)',     badge: 'badge-accent',  label: 'In Progress' },
  upcoming:  { color: 'var(--text-light)', badge: 'badge-warning', label: 'Upcoming'    },
}

export default function Roadmap() {
  const { data, loading, error, refetch }      = useFetch(() => api.getRoadmap(STUDENT_ID))
  const { data: aiData, loading: aiLoading }   = useFetch(() => api.getRecommendations(STUDENT_ID))
  const [toggling, setToggling] = useState(null)

  if (loading) return <LoadingState />
  if (error)   return <ErrorState message={error} />

  const { phases, progress_pct, done_tasks, total_tasks } = data

  async function handleToggle(task_key) {
    setToggling(task_key)
    try {
      await api.toggleTask(STUDENT_ID, task_key)
      await refetch()
    } finally {
      setToggling(null)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Learning Roadmap</h1>
        <p>Your personalized 20-week plan. Click any task to mark it complete.</p>
      </div>

      {/* ── Existing progress bar ── */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <p style={{ fontWeight: 600 }}>Overall Progress</p>
          <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{progress_pct}% — {done_tasks}/{total_tasks} tasks</span>
        </div>
        <div className="progress-bar" style={{ height: 10 }}>
          <div className="progress-fill" style={{ width: `${progress_pct}%` }} />
        </div>
      </div>

      {/* ── Existing phases ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 24 }}>
        {phases.map(({ phase, duration, status, tasks }) => {
          const { badge, label, color } = statusStyle[status] ?? statusStyle.upcoming
          const done = tasks.filter(t => t.done).length
          return (
            <div className="card" key={phase}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 15 }}>{phase}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>
                    <Clock size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                    {duration} · {done}/{tasks.length} tasks
                  </p>
                </div>
                <span className={`badge ${badge}`}>{label}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {tasks.map(({ task_key, title, resource, done: taskDone }) => {
                  const isToggling = toggling === task_key
                  return (
                    <div
                      key={task_key}
                      onClick={() => !isToggling && handleToggle(task_key)}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '10px 14px',
                        background: taskDone ? 'var(--success-soft)' : 'var(--surface-2)',
                        borderRadius: 8, cursor: isToggling ? 'wait' : 'pointer',
                        border: `1px solid ${taskDone ? 'var(--success)' : 'transparent'}`,
                        opacity: isToggling ? 0.6 : 1,
                        transition: 'all 0.15s',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {taskDone
                          ? <CheckCircle size={16} color="var(--success)" />
                          : <Circle      size={16} color={color} />
                        }
                        <span style={{
                          fontSize: 13.5,
                          textDecoration: taskDone ? 'line-through' : 'none',
                          color: taskDone ? 'var(--text-muted)' : 'var(--text)',
                        }}>
                          {title}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent)', fontSize: 12, fontWeight: 500 }}>
                        <ExternalLink size={12} /> {resource}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Adaption AI suggested steps (additive) ── */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Zap size={16} color="var(--accent)" />
          <p className="card-title" style={{ marginBottom: 0 }}>AI-Suggested Learning Steps — Adaption Dataset</p>
          {aiData?.dataset_powered && (
            <span className="badge badge-accent" style={{ marginLeft: 'auto' }}>
              {aiData.matched_count} examples analysed
            </span>
          )}
        </div>

        {aiLoading && (
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Loading AI suggestions…</p>
        )}

        {!aiLoading && aiData && !aiData.dataset_powered && (
          <div style={{ padding: '12px 16px', background: 'var(--surface-2)', borderRadius: 8 }}>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{aiData.message}</p>
          </div>
        )}

        {!aiLoading && aiData?.dataset_powered && (
          <>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
              Steps extracted from {aiData.matched_count} real dataset examples for <strong>{aiData.target_role}</strong>.
            </p>

            {aiData.roadmap_steps.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No additional steps found in the dataset for this role.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {aiData.roadmap_steps.map((step, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 14px', background: 'var(--accent-soft)', borderRadius: 8 }}>
                    <div style={{ minWidth: 24, height: 24, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ color: '#fff', fontSize: 11, fontWeight: 700 }}>{i + 1}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Lightbulb size={14} color="var(--accent)" />
                      <span style={{ fontSize: 13.5, color: 'var(--text)' }}>{step}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

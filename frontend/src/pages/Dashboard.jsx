import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { Star, TrendingUp, Target, BookOpen, ArrowUpRight } from 'lucide-react'
import { api, STUDENT_ID } from '../api'
import { useFetch } from '../hooks/useFetch'
import { LoadingState, ErrorState } from '../components/States'

export default function Dashboard() {
  const score   = useFetch(() => api.getScore(STUDENT_ID))
  const gap     = useFetch(() => api.getSkillGap(STUDENT_ID))
  const roadmap = useFetch(() => api.getRoadmap(STUDENT_ID))
  const student = useFetch(() => api.getStudent(STUDENT_ID))

  const loading = score.loading || gap.loading || roadmap.loading || student.loading
  const error   = score.error   || gap.error   || roadmap.error   || student.error

  if (loading) return <LoadingState />
  if (error)   return <ErrorState message={error} />

  const { overall, label, breakdown } = score.data
  const { met, partial, missing }     = gap.data
  const { progress_pct, done_tasks, total_tasks } = roadmap.data

  const radarData = breakdown.map(b => ({ skill: b.category.split(' ')[0], score: b.score }))

  const stats = [
    { label: 'Career Score',     value: `${overall} / 100`,           delta: label,                          icon: Star,       color: '#7c3aed' },
    { label: 'Skills Matched',   value: `${met} / ${met+partial+missing}`, delta: `${missing} gaps remaining`, icon: Target,     color: '#2d5282' },
    { label: 'Roadmap Progress', value: `${progress_pct}%`,           delta: `${done_tasks}/${total_tasks} tasks done`, icon: TrendingUp, color: '#059669' },
    { label: 'Skills in Profile',value: `${met + partial}`,           delta: `${partial} need improvement`,  icon: BookOpen,   color: '#d97706' },
  ]

  const activity = [
    { text: `Target role: ${gap.data.target_role} at ${gap.data.target_company}`, badge: 'badge-accent' },
    { text: `Career score: ${overall}/100 — ${label}`,                            badge: overall >= 70 ? 'badge-success' : 'badge-warning' },
    { text: `${missing} skills missing for your target role`,                     badge: missing > 0 ? 'badge-danger' : 'badge-success' },
    { text: `Roadmap ${progress_pct}% complete — keep going!`,                    badge: 'badge-accent' },
  ]

  return (
    <div>
      <div className="page-header">
        <h1>Welcome back, {student.data.name.split(' ')[0]} 👋</h1>
        <p>Here's your placement readiness snapshot for today.</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        {stats.map(({ label: lbl, value, delta, icon: Icon, color }) => (
          <div className="card" key={lbl} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{lbl}</p>
                <p style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{value}</p>
              </div>
              <div style={{ background: color + '18', borderRadius: 10, padding: 10 }}>
                <Icon size={20} color={color} />
              </div>
            </div>
            <p style={{ fontSize: 12, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <ArrowUpRight size={13} /> {delta}
            </p>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <p className="card-title">Placement Readiness Radar</p>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <Radar dataKey="score" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.2} strokeWidth={2} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <p className="card-title">Readiness Summary</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {activity.map(({ text, badge }) => (
              <div key={text} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <p style={{ fontSize: 13.5, color: 'var(--text)', lineHeight: 1.4 }}>{text}</p>
                <span className={`badge ${badge}`} style={{ flexShrink: 0 }}>info</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20 }}>
            <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 10 }}>Score Breakdown</p>
            {breakdown.map(({ category, score: s }) => (
              <div key={category} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{category}</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{s}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${s}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

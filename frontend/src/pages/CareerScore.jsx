import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { api, STUDENT_ID } from '../api'
import { useFetch } from '../hooks/useFetch'
import { LoadingState, ErrorState } from '../components/States'

function scoreColor(s) {
  if (s >= 70) return 'var(--success)'
  if (s >= 50) return 'var(--warning)'
  return 'var(--danger)'
}

function badgeClass(label) {
  if (label.includes('High'))     return 'badge-success'
  if (label.includes('Good'))     return 'badge-success'
  if (label.includes('Moderate')) return 'badge-warning'
  return 'badge-danger'
}

export default function CareerScore() {
  const { data, loading, error } = useFetch(() => api.getScore(STUDENT_ID))

  if (loading) return <LoadingState />
  if (error)   return <ErrorState message={error} />

  const { overall, label, breakdown } = data

  return (
    <div>
      <div className="page-header">
        <h1>Career Readiness Score</h1>
        <p>Your overall placement readiness based on skills, projects, and profile completeness.</p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start', marginBottom: 24 }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <p className="card-title" style={{ textAlign: 'left' }}>Overall Score</p>
          <ResponsiveContainer width="100%" height={220}>
            <RadialBarChart
              innerRadius="60%" outerRadius="90%"
              data={[{ value: 100, fill: '#f1f5f9' }, { name: 'Score', value: overall, fill: '#7c3aed' }]}
              startAngle={180} endAngle={0}
            >
              <RadialBar dataKey="value" cornerRadius={8} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div style={{ marginTop: -40 }}>
            <p style={{ fontSize: 48, fontWeight: 800, color: 'var(--accent)' }}>{overall}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>out of 100</p>
            <span className={`badge ${badgeClass(label)}`} style={{ marginTop: 8 }}>{label}</span>
          </div>
        </div>

        <div className="card">
          <p className="card-title">Score Breakdown</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {breakdown.map(({ category, score }) => (
              <div key={category}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 13.5 }}>{category}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: scoreColor(score) }}>{score}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${score}%`, background: scoreColor(score) }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <p className="card-title">Score Comparison (Bar View)</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={breakdown} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="category" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }} />
            <Bar dataKey="score" fill="#7c3aed" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

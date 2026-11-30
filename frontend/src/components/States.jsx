import { Loader2, AlertCircle } from 'lucide-react'

export function LoadingState() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, gap: 10, color: 'var(--text-muted)' }}>
      <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
      <span style={{ fontSize: 14 }}>Loading…</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

export function ErrorState({ message }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 20px', background: 'var(--danger-soft)', borderRadius: 'var(--radius)', color: 'var(--danger)' }}>
      <AlertCircle size={18} />
      <span style={{ fontSize: 14 }}>{message || 'Something went wrong. Is the backend running?'}</span>
    </div>
  )
}

import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { Component } from 'react'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import ResumeUpload from './pages/ResumeUpload'
import CareerScore from './pages/CareerScore'
import SkillGap from './pages/SkillGap'
import Roadmap from './pages/Roadmap'
import TargetRoles from './pages/TargetRoles'
import Progress from './pages/Progress'

class ErrorBoundary extends Component {
  state = { hasError: false, message: '' }
  static getDerivedStateFromError(e) { return { hasError: true, message: e.message } }
  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <p style={{ fontSize: 48 }}>⚠️</p>
        <p style={{ fontWeight: 700, fontSize: 18, marginTop: 12 }}>Something went wrong</p>
        <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>{this.state.message}</p>
        <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => this.setState({ hasError: false })}>
          Try again
        </button>
      </div>
    )
  }
}

function NotFound() {
  const navigate = useNavigate()
  return (
    <div style={{ padding: 60, textAlign: 'center' }}>
      <p style={{ fontSize: 64, fontWeight: 800, color: 'var(--accent)' }}>404</p>
      <p style={{ fontWeight: 700, fontSize: 20, marginTop: 8 }}>Page not found</p>
      <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>The page you're looking for doesn't exist.</p>
      <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/dashboard')}>
        Go to Dashboard
      </button>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="layout">
        <Sidebar />
        <div className="main-content">
          <TopBar />
          <main className="page-body">
            <ErrorBoundary>
              <Routes>
                <Route path="/"           element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard"  element={<Dashboard />} />
                <Route path="/profile"    element={<Profile />} />
                <Route path="/resume"     element={<ResumeUpload />} />
                <Route path="/score"      element={<CareerScore />} />
                <Route path="/skill-gap"  element={<SkillGap />} />
                <Route path="/roadmap"    element={<Roadmap />} />
                <Route path="/targets"    element={<TargetRoles />} />
                <Route path="/progress"   element={<Progress />} />
                <Route path="*"           element={<NotFound />} />
              </Routes>
            </ErrorBoundary>
          </main>
        </div>
      </div>
    </BrowserRouter>
  )
}

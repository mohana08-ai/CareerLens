import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, User, FileText, Star,
  BarChart2, Map, Target, TrendingUp, Zap
} from 'lucide-react'

const links = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/profile',   icon: User,            label: 'My Profile' },
  { to: '/resume',    icon: FileText,         label: 'Resume Upload' },
  { to: '/score',     icon: Star,             label: 'Career Score' },
  { to: '/skill-gap', icon: BarChart2,        label: 'Skill Gap' },
  { to: '/roadmap',   icon: Map,              label: 'Roadmap' },
  { to: '/targets',   icon: Target,           label: 'Target Roles' },
  { to: '/progress',  icon: TrendingUp,       label: 'Progress' },
]

export default function Sidebar() {
  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <Zap size={22} color="#8b5cf6" />
        <span style={styles.logoText}>CareerLens <span style={styles.logoAI}>AI</span></span>
      </div>

      <nav style={styles.nav}>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              ...styles.link,
              ...(isActive ? styles.linkActive : {}),
            })}
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div style={styles.footer}>
        <div style={styles.footerCard}>
          <p style={{ fontWeight: 600, fontSize: 13 }}>CodeDia 2026</p>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12, marginTop: 2 }}>
            Placement Intelligence
          </p>
        </div>
      </div>
    </aside>
  )
}

const styles = {
  sidebar: {
    width: 'var(--sidebar-width)',
    background: 'linear-gradient(180deg, #1e3a5f 0%, #0f2040 100%)',
    position: 'fixed',
    top: 0, left: 0, bottom: 0,
    display: 'flex',
    flexDirection: 'column',
    zIndex: 100,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '20px 20px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
  },
  logoText: {
    color: '#fff',
    fontWeight: 700,
    fontSize: 16,
    letterSpacing: '-0.3px',
  },
  logoAI: {
    color: '#8b5cf6',
  },
  nav: {
    flex: 1,
    padding: '12px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  link: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '9px 12px',
    borderRadius: 8,
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13.5,
    fontWeight: 500,
    transition: 'all 0.15s',
  },
  linkActive: {
    background: 'rgba(139,92,246,0.18)',
    color: '#c4b5fd',
  },
  footer: {
    padding: '12px 10px 16px',
  },
  footerCard: {
    background: 'rgba(255,255,255,0.06)',
    borderRadius: 8,
    padding: '12px 14px',
    color: '#fff',
  },
}

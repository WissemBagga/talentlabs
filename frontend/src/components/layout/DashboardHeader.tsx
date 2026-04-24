import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'

export default function DashboardHeader() {
  const { user, logout } = useAuthStore()
  const nav = useNavigate()

  const onLogout = () => {
    logout()
    nav('/')
  }

  const roleBadge = {
    admin: { text: 'Admin', bg: 'bg-red-100', color: 'text-red-800' },
    supervisor: { text: 'Superviseur', bg: 'bg-purple-100', color: 'text-purple-800' },
    subscriber: { text: 'Abonné', bg: 'bg-accent-soft', color: 'text-accent' },
  }[user?.role || 'subscriber']

  const navLinks = user?.role === 'admin' ? [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/content', label: 'Contenu' },
    { to: '/admin/guides', label: 'Guides' },
    { to: '/admin/offers', label: 'Offres' },
    { to: '/admin/reviews', label: 'Avis' },
  ] : user?.role === 'supervisor' ? [
    { to: '/supervisor', label: 'Mon contenu' },
    { to: '/admin/content', label: '📚 Gérer domaines' },
    { to: '/admin/guides', label: '📖 Guides' },
    { to: '/supervisor/cv', label: 'CV à commenter' },
    { to: '/supervisor/stats', label: 'Stats' },
  ] : [
    { to: '/dashboard', label: 'Domaines' },
    { to: '/dashboard/guides', label: 'Guides' },
    { to: '/dashboard/cv', label: 'CV & Carrière' },
    { to: '/dashboard/rapports', label: 'Rapports' },
    { to: '/dashboard/offers', label: 'Stages & Emplois' },
    { to: '/dashboard/profile', label: 'Profil' },
  ]

  const logoTarget = user?.role === 'admin' ? '/admin'
    : user?.role === 'supervisor' ? '/supervisor'
    : user ? '/dashboard'
    : '/'

  return (
    <nav className="bg-white border-b border-border px-6 py-3.5">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-6">
          <Link to={logoTarget} className="flex items-center gap-2.5 no-underline text-ink-900">
            <span className="w-7 h-7 bg-ink-900 rounded-md flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M4 18L10 12L14 15L20 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M15 7H20V12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="font-semibold text-[15px]">TalentLab</span>
            <span className={`text-[11px] px-2 py-0.5 rounded-md font-semibold ${roleBadge.bg} ${roleBadge.color}`}>
              {roleBadge.text}
            </span>
          </Link>
          <div className="flex gap-5">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end
                className={({isActive}) =>
                  `text-[14px] ${isActive ? 'text-ink-900 font-medium border-b-2 border-ink-900 pb-2 -mb-2.5' : 'text-ink-500'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[13px] text-green-700 font-medium">{user?.full_name}</span>
          <button onClick={onLogout} className="text-[12px] text-ink-500 hover:text-ink-900">
            Déconnexion
          </button>
        </div>
      </div>
    </nav>
  )
}

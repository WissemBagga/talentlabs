import { Link, NavLink } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'

export default function PublicHeader() {
  const user = useAuthStore((s) => s.user)

  return (
    <nav className="bg-white border-b border-border px-6 py-3.5">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2.5 no-underline text-ink-900">
          <span className="w-7 h-7 bg-ink-900 rounded-md flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M4 18L10 12L14 15L20 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M15 7H20V12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="font-semibold text-[15px]">TalentLab</span>
        </Link>
        <div className="flex gap-5 items-center text-[14px]">
          <NavLink to="/a-propos" className={({isActive})=>isActive?'text-accent font-medium':'text-ink-500'}>À propos</NavLink>
          <NavLink to="/domaines" className={({isActive})=>isActive?'text-accent font-medium':'text-ink-500'}>Domaines</NavLink>
          <NavLink to="/competitions" className={({isActive})=>isActive?'text-accent font-medium':'text-ink-500'}>Compétitions</NavLink>
          <NavLink to="/stages" className={({isActive})=>isActive?'text-accent font-medium':'text-ink-500'}>Stages & PFE</NavLink>
          <NavLink to="/communaute" className={({isActive})=>isActive?'text-accent font-medium':'text-ink-500'}>Communauté</NavLink>
          <NavLink to="/aide-financiere" className="text-green-600 font-medium">Aide financière</NavLink>
          {user ? (
            <Link
              to={user.role === 'admin' ? '/admin' : user.role === 'supervisor' ? '/supervisor' : '/dashboard'}
              className="text-green-600 font-medium"
              title="Accéder à votre dashboard"
            >
              {user.full_name || user.email}
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-ink-900 font-medium">Connexion</Link>
              <Link to="/register" className="tl-btn-accent">Rejoindre →</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

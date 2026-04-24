import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authApi } from '@/api/endpoints'
import { useAuthStore } from '@/store/auth'
import PublicHeader from '@/components/layout/PublicHeader'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const setAuth = useAuthStore((s) => s.setAuth)
  const nav = useNavigate()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const r = await authApi.login(email, password)
      setAuth(r.user, r.access_token, r.refresh_token)
      const dest = r.user.role === 'admin' ? '/admin' : r.user.role === 'supervisor' ? '/supervisor' : '/dashboard'
      nav(dest)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur de connexion')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />
      <div className="max-w-md mx-auto px-6 py-16">
        <div className="tl-card">
          <h1 className="text-[24px] font-semibold text-ink-900 mb-2">Connexion</h1>
          <p className="text-[13px] text-ink-500 mb-6">Bon retour sur TalentLab 👋</p>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="text-[12px] font-medium text-ink-600 block mb-1">Email</label>
              <input type="email" required value={email} onChange={(e)=>setEmail(e.target.value)}
                     className="w-full border border-border rounded-lg px-3 py-2.5 text-[14px] focus:outline-none focus:border-accent" />
            </div>
            <div>
              <label className="text-[12px] font-medium text-ink-600 block mb-1">Mot de passe</label>
              <input type="password" required value={password} onChange={(e)=>setPassword(e.target.value)}
                     className="w-full border border-border rounded-lg px-3 py-2.5 text-[14px] focus:outline-none focus:border-accent" />
            </div>
            {error && <p className="text-[12px] text-red-600">{error}</p>}
            <button type="submit" disabled={loading} className="tl-btn-primary w-full">
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>
          <p className="text-[12px] text-ink-500 text-center mt-4">
            Pas de compte ? <Link to="/register" className="text-accent font-medium">Créer un compte</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

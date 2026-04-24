import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { authApi, domainsApi } from '@/api/endpoints'
import { useAuthStore } from '@/store/auth'
import PublicHeader from '@/components/layout/PublicHeader'

export default function Register() {
  const { data: domains } = useQuery({ queryKey: ['domains'], queryFn: domainsApi.list })
  const [form, setForm] = useState({
    email: '', password: '', first_name: '', last_name: '',
    main_domain_id: '', school: '', city: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const setAuth = useAuthStore((s) => s.setAuth)
  const nav = useNavigate()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const payload: any = {
        email: form.email,
        password: form.password,
        first_name: form.first_name,
        last_name: form.last_name,
        school: form.school,
        city: form.city,
      }
      if (form.main_domain_id) payload.main_domain_id = parseInt(form.main_domain_id)
      const r = await authApi.register(payload)
      setAuth(r.user, r.access_token, r.refresh_token)
      nav('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur inscription')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />
      <div className="max-w-lg mx-auto px-6 py-12">
        <div className="tl-card">
          <h1 className="text-[24px] font-semibold text-ink-900 mb-2">Rejoindre TalentLab</h1>
          <p className="text-[13px] text-ink-500 mb-6">Gratuit pour commencer · Passe Pro à 30 TND/mois après.</p>
          <form onSubmit={onSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Prénom" required value={form.first_name} onChange={(e)=>setForm({...form,first_name:e.target.value})} className="border border-border rounded-lg px-3 py-2.5 text-[14px]" />
              <input placeholder="Nom" required value={form.last_name} onChange={(e)=>setForm({...form,last_name:e.target.value})} className="border border-border rounded-lg px-3 py-2.5 text-[14px]" />
            </div>
            <input type="email" placeholder="Email" required value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} className="w-full border border-border rounded-lg px-3 py-2.5 text-[14px]" />
            <input type="password" placeholder="Mot de passe (min 8 caractères)" required minLength={8} value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} className="w-full border border-border rounded-lg px-3 py-2.5 text-[14px]" />
            <select value={form.main_domain_id} onChange={(e)=>setForm({...form,main_domain_id:e.target.value})} className="w-full border border-border rounded-lg px-3 py-2.5 text-[14px]">
              <option value="">Mon domaine principal (optionnel)</option>
              {domains?.map((d) => <option key={d.id} value={d.id}>{d.icon} {d.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="École (ENIG, INSAT...)" value={form.school} onChange={(e)=>setForm({...form,school:e.target.value})} className="border border-border rounded-lg px-3 py-2.5 text-[14px]" />
              <input placeholder="Ville" value={form.city} onChange={(e)=>setForm({...form,city:e.target.value})} className="border border-border rounded-lg px-3 py-2.5 text-[14px]" />
            </div>
            {error && <p className="text-[12px] text-red-600">{error}</p>}
            <button type="submit" disabled={loading} className="tl-btn-primary w-full">
              {loading ? 'Création…' : 'Créer mon compte'}
            </button>
          </form>
          <p className="text-[12px] text-ink-500 text-center mt-4">
            Déjà inscrit ? <Link to="/login" className="text-accent font-medium">Se connecter</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

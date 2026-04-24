import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi, domainsApi } from '@/api/endpoints'
import { useAuthStore } from '@/store/auth'
import DashboardHeader from '@/components/layout/DashboardHeader'

export default function Profile() {
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)
  const qc = useQueryClient()
  const { data: domains } = useQuery({ queryKey: ['domains'], queryFn: domainsApi.list })

  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    school: user?.school || '',
    city: user?.city || '',
    bio: user?.bio || '',
    linkedin_url: user?.linkedin_url || '',
    github_url: user?.github_url || '',
    main_domain_id: user?.main_domain_id?.toString() || '',
    public_profile: user?.public_profile || false,
  })
  const [saved, setSaved] = useState(false)

  const save = useMutation({
    mutationFn: () => authApi.updateMe({
      ...form,
      main_domain_id: form.main_domain_id ? parseInt(form.main_domain_id) : null,
    } as any),
    onSuccess: (u) => { setUser(u); setSaved(true); setTimeout(() => setSaved(false), 2500); qc.invalidateQueries() },
  })

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-2xl mx-auto">
        <h1 className="text-[22px] font-semibold text-ink-900 mb-6">Mon profil</h1>
        <div className="tl-card space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-[12px] text-ink-600 font-medium">Prénom</label><input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="w-full border border-border rounded-lg px-3 py-2 text-[14px] mt-1" /></div>
            <div><label className="text-[12px] text-ink-600 font-medium">Nom</label><input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="w-full border border-border rounded-lg px-3 py-2 text-[14px] mt-1" /></div>
          </div>
          <div>
            <label className="text-[12px] text-ink-600 font-medium">Mon domaine principal</label>
            <select value={form.main_domain_id} onChange={(e) => setForm({ ...form, main_domain_id: e.target.value })} className="w-full border border-border rounded-lg px-3 py-2 text-[14px] mt-1">
              <option value="">Aucun</option>
              {domains?.map((d) => <option key={d.id} value={d.id}>{d.icon} {d.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-[12px] text-ink-600 font-medium">École</label><input value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} className="w-full border border-border rounded-lg px-3 py-2 text-[14px] mt-1" /></div>
            <div><label className="text-[12px] text-ink-600 font-medium">Ville</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full border border-border rounded-lg px-3 py-2 text-[14px] mt-1" /></div>
          </div>
          <div><label className="text-[12px] text-ink-600 font-medium">Bio</label><textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full border border-border rounded-lg px-3 py-2 text-[14px] mt-1" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-[12px] text-ink-600 font-medium">LinkedIn URL</label><input value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} className="w-full border border-border rounded-lg px-3 py-2 text-[14px] mt-1" /></div>
            <div><label className="text-[12px] text-ink-600 font-medium">GitHub URL</label><input value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} className="w-full border border-border rounded-lg px-3 py-2 text-[14px] mt-1" /></div>
          </div>
          <label className="flex gap-2 items-center text-[13px] text-ink-600">
            <input type="checkbox" checked={form.public_profile} onChange={(e) => setForm({ ...form, public_profile: e.target.checked })} />
            Rendre mon profil visible dans la communauté publique
          </label>
          <button onClick={() => save.mutate()} disabled={save.isPending} className="tl-btn-primary">
            {save.isPending ? 'Enregistrement…' : 'Enregistrer'}
          </button>
          {saved && <p className="text-[12px] text-green-600">✓ Profil enregistré</p>}
        </div>
      </section>
    </div>
  )
}

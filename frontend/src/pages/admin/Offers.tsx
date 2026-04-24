import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { offersApi, domainsApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'
import type { Country, OfferType } from '@/types'

const COUNTRY_FLAGS: Record<string, string> = { TN: '🇹🇳', FR: '🇫🇷', CA: '🇨🇦' }

export default function AdminOffers() {
  const qc = useQueryClient()
  const [status, setStatus] = useState<'pending' | 'published' | 'all'>('pending')
  const [page, setPage] = useState(1)
  const [creating, setCreating] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-offers', status, page],
    queryFn: () => offersApi.adminList({ status, page, per_page: 30 }),
  })
  const { data: domains } = useQuery({ queryKey: ['domains'], queryFn: domainsApi.list })

  const approve = useMutation({
    mutationFn: (id: number) => offersApi.update(id, { active: true }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-offers'] })
      qc.invalidateQueries({ queryKey: ['offers'] })
    },
  })
  const unpublish = useMutation({
    mutationFn: (id: number) => offersApi.update(id, { active: false }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-offers'] })
      qc.invalidateQueries({ queryKey: ['offers'] })
    },
  })
  const remove = useMutation({
    mutationFn: (id: number) => offersApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-offers'] })
      qc.invalidateQueries({ queryKey: ['offers'] })
    },
  })

  const [form, setForm] = useState<any>({
    title: '', type: 'pfe', company: '', country: 'TN', location: '', duration: '', remuneration: '',
    description: '', profile_required: '', contact_email: '', contact_name: '',
    domain_id: '', closing_date: '',
  })

  const create = useMutation({
    mutationFn: () =>
      offersApi.create({
        ...form,
        domain_id: form.domain_id ? parseInt(form.domain_id) : undefined,
        competencies: [],
        active: true,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-offers'] })
      setCreating(false)
      setForm({ title: '', type: 'pfe', company: '', country: 'TN', location: '', duration: '', remuneration: '', description: '', profile_required: '', contact_email: '', contact_name: '', domain_id: '', closing_date: '' })
    },
  })

  const pendingCount = data?.total && status === 'pending' ? data.total : undefined
  const offers = data?.offers || []

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
          <h1 className="text-[22px] font-semibold">
            💼 Modération des offres
            {status === 'pending' && pendingCount !== undefined && pendingCount > 0 && (
              <span className="ml-2 text-[12px] bg-amber-100 text-amber-800 font-semibold px-2 py-0.5 rounded-md align-middle">
                {pendingCount} en attente
              </span>
            )}
          </h1>
          <button onClick={() => setCreating(!creating)} className="tl-btn-primary btn-lift text-[12px]">
            {creating ? 'Annuler' : '+ Créer une offre'}
          </button>
        </div>

        {/* Filtres statut */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {(['pending', 'published', 'all'] as const).map((s) => (
            <button
              key={s}
              onClick={() => { setStatus(s); setPage(1) }}
              className={`text-[13px] px-3 py-2 rounded-lg border transition-colors ${
                status === s ? 'bg-ink-900 text-white border-ink-900' : 'bg-white text-ink-500 border-border hover:bg-gray-50'
              }`}
            >
              {s === 'pending' ? '⏳ En attente' : s === 'published' ? '✓ Publiées' : 'Toutes'}
            </button>
          ))}
        </div>

        {/* Formulaire création admin */}
        {creating && (
          <div className="tl-card mb-6 space-y-3">
            <h3 className="text-[15px] font-semibold">Nouvelle offre</h3>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Titre *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="border border-border rounded-lg px-3 py-2 text-[13px]" />
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="border border-border rounded-lg px-3 py-2 text-[13px]">
                <option value="pfe">Stage PFE</option>
                <option value="stage">Stage</option>
                <option value="stage_ete">Stage d'été</option>
                <option value="alternance">Alternance</option>
                <option value="cdi">CDI</option>
                <option value="cdd">CDD</option>
                <option value="freelance">Freelance</option>
              </select>
              <input placeholder="Société *" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="border border-border rounded-lg px-3 py-2 text-[13px]" />
              <select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="border border-border rounded-lg px-3 py-2 text-[13px]">
                <option value="TN">🇹🇳 Tunisie</option>
                <option value="FR">🇫🇷 France</option>
                <option value="CA">🇨🇦 Canada</option>
              </select>
              <input placeholder="Lieu" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="border border-border rounded-lg px-3 py-2 text-[13px]" />
              <input placeholder="Durée (ex: 6 mois)" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="border border-border rounded-lg px-3 py-2 text-[13px]" />
              <input placeholder="Rémunération" value={form.remuneration} onChange={(e) => setForm({ ...form, remuneration: e.target.value })} className="border border-border rounded-lg px-3 py-2 text-[13px]" />
              <select value={form.domain_id} onChange={(e) => setForm({ ...form, domain_id: e.target.value })} className="border border-border rounded-lg px-3 py-2 text-[13px]">
                <option value="">Domaine (optionnel)</option>
                {domains?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <input placeholder="Email contact *" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} className="border border-border rounded-lg px-3 py-2 text-[13px]" />
              <input placeholder="Nom contact" value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} className="border border-border rounded-lg px-3 py-2 text-[13px]" />
            </div>
            <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full border border-border rounded-lg px-3 py-2 text-[13px]" />
            <textarea placeholder="Profil recherché" value={form.profile_required} onChange={(e) => setForm({ ...form, profile_required: e.target.value })} rows={2} className="w-full border border-border rounded-lg px-3 py-2 text-[13px]" />
            <button onClick={() => create.mutate()} disabled={create.isPending} className="tl-btn-primary btn-lift text-[13px] px-5 py-2">
              {create.isPending ? '…' : "Publier l'offre"}
            </button>
          </div>
        )}

        {/* Table */}
        {isLoading ? (
          <Loading />
        ) : offers.length === 0 ? (
          <div className="tl-card text-center text-ink-500 text-[14px] py-12">
            Aucune offre dans cette catégorie.
          </div>
        ) : (
          <>
            <div className="tl-card p-0 overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="text-ink-500 border-b border-border text-[11px] uppercase tracking-wider">
                    <th className="text-left py-3 px-3 font-semibold">Titre</th>
                    <th className="text-left py-3 px-3 font-semibold">Type</th>
                    <th className="text-left py-3 px-3 font-semibold">Société</th>
                    <th className="text-left py-3 px-3 font-semibold">Pays</th>
                    <th className="text-left py-3 px-3 font-semibold">Statut</th>
                    <th className="text-left py-3 px-3 font-semibold">Candidatures</th>
                    <th className="text-right py-3 px-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {offers.map((o) => (
                    <tr key={o.id} className="border-b border-border hover:bg-gray-50 align-top">
                      <td className="py-3 px-3">
                        <div className="font-medium text-ink-900">{o.title}</div>
                        <div className="text-[11px] text-ink-500 mt-0.5">{o.location || '—'}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="text-[11px] px-2 py-0.5 rounded-md font-medium" style={{ background: '#F3F4F6' }}>
                          {o.type}
                        </span>
                      </td>
                      <td className="py-3 px-3">{o.company}</td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {COUNTRY_FLAGS[o.country || 'TN']} {o.country || 'TN'}
                      </td>
                      <td className="py-3 px-3">
                        {o.active ? (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-green-100 text-green-800">
                            ✓ Publiée
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                            ⏳ En attente
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">{o.applications_count || 0}</td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          {!o.active ? (
                            <button
                              onClick={() => approve.mutate(o.id)}
                              disabled={approve.isPending}
                              className="text-[11px] bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 rounded-md font-medium disabled:opacity-50"
                            >
                              ✓ Approuver
                            </button>
                          ) : (
                            <button
                              onClick={() => unpublish.mutate(o.id)}
                              disabled={unpublish.isPending}
                              className="text-[11px] bg-amber-500 hover:bg-amber-600 text-white px-2.5 py-1 rounded-md font-medium disabled:opacity-50"
                            >
                              Retirer
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (confirm(`Supprimer définitivement "${o.title}" ?`)) remove.mutate(o.id)
                            }}
                            disabled={remove.isPending}
                            className="text-[11px] bg-white text-red-600 border border-red-200 hover:bg-red-50 px-2.5 py-1 rounded-md font-medium disabled:opacity-50"
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {data && data.pages > 1 && (
              <div className="flex justify-center items-center gap-1 mt-6">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 text-[13px] border border-border rounded-lg bg-white disabled:opacity-40 hover:bg-gray-50"
                >
                  ‹ Précédent
                </button>
                <span className="text-[13px] text-ink-500 px-3">Page {page} / {data.pages}</span>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= data.pages}
                  className="px-3 py-1.5 text-[13px] border border-border rounded-lg bg-white disabled:opacity-40 hover:bg-gray-50"
                >
                  Suivant ›
                </button>
              </div>
            )}
          </>
        )}

        <p className="text-[11px] text-ink-400 mt-4">
          💡 Les offres soumises publiquement arrivent ici en "⏳ En attente". Elles ne sont visibles sur /stages qu'après approbation.
        </p>
      </section>
    </div>
  )
}

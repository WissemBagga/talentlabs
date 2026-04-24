import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { adminApi, domainsApi } from '@/api/endpoints'
import { useAuthStore } from '@/store/auth'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'
import type { Domain, User } from '@/types'

export default function Content() {
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const isAdmin = user?.role === 'admin'
  const { data: domains, isLoading } = useQuery({ queryKey: ['domains'], queryFn: domainsApi.list })

  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Domain | null>(null)

  const createMut = useMutation({
    mutationFn: (data: Partial<Domain>) => domainsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['domains'] })
      setCreating(false)
    },
  })
  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Domain> }) => domainsApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['domains'] })
      setEditing(null)
    },
  })
  const deleteMut = useMutation({
    mutationFn: (id: number) => domainsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['domains'] }),
  })

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
          <div>
            <h1 className="text-[22px] font-semibold mb-1">📚 Gestion du contenu</h1>
            <p className="text-[13px] text-ink-500">
              {isAdmin
                ? 'Gère les 16 domaines, phases et projets.'
                : `Gère ${domains?.length || 0} domaine${(domains?.length || 0) > 1 ? 's' : ''} que tu supervises.`}
            </p>
          </div>
          <button onClick={() => setCreating(true)} className="tl-btn-primary btn-lift text-[13px] px-5 py-2">
            + Nouveau domaine
          </button>
        </div>


        {isLoading ? <Loading /> : (
          <div className="tl-card overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-ink-500 border-b border-border text-[11px] uppercase tracking-wider">
                  <th className="text-left py-3 px-2 font-semibold">Domaine</th>
                  <th className="text-left py-3 px-2 font-semibold">Superviseur</th>
                  <th className="text-left py-3 px-2 font-semibold">Statut</th>
                  <th className="text-left py-3 px-2 font-semibold">Phases</th>
                  <th className="text-left py-3 px-2 font-semibold">Projets</th>
                  <th className="text-left py-3 px-2 font-semibold">Abonnés</th>
                  <th className="text-right py-3 px-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {domains?.map((d) => (
                  <tr key={d.id} className="border-b border-border hover:bg-gray-50">
                    <td className="py-3 px-2 font-medium">{d.icon} {d.name}</td>
                    <td className="py-3 px-2 text-ink-500">{d.supervisor_name || '—'}</td>
                    <td className="py-3 px-2">
                      {d.status === 'active' ? (
                        <span className="text-[11px] bg-green-100 text-green-800 px-2 py-0.5 rounded-md">Ouvert</span>
                      ) : (
                        <span className="text-[11px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">À recruter</span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-center">{d.phases_count}</td>
                    <td className="py-3 px-2 text-center">{d.projects_count}</td>
                    <td className="py-3 px-2 text-center">{d.members_count}</td>
                    <td className="py-3 px-2 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <Link to={`/admin/content/${d.slug}`} className="tl-btn-outline btn-lift text-[11px] px-2 py-1">
                          Gérer →
                        </Link>
                        <button
                          onClick={() => setEditing(d)}
                          className="text-[11px] bg-white border border-border hover:bg-gray-50 px-2 py-1 rounded-md"
                        >
                          ✏️ Éditer
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => {
                              if (confirm(`Désactiver le domaine "${d.name}" ? (les phases/projets restent en DB)`)) deleteMut.mutate(d.id)
                            }}
                            className="text-[11px] text-red-600 border border-red-200 hover:bg-red-50 px-2 py-1 rounded-md"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {creating && (
          <DomainModal
            onClose={() => setCreating(false)}
            onSave={(data) => createMut.mutate(data)}
            isPending={createMut.isPending}
            title="+ Nouveau domaine"
          />
        )}
        {editing && (
          <DomainModal
            domain={editing}
            onClose={() => setEditing(null)}
            onSave={(data) => updateMut.mutate({ id: editing.id, data })}
            isPending={updateMut.isPending}
            title={`✏️ Éditer ${editing.name}`}
          />
        )}
      </section>
    </div>
  )
}

function DomainModal({
  domain, onClose, onSave, isPending, title,
}: {
  domain?: Domain
  onClose: () => void
  onSave: (data: Partial<Domain>) => void
  isPending: boolean
  title: string
}) {
  const [form, setForm] = useState<{
    name: string; icon: string; stack: string; status: 'active' | 'recruiting';
    supervisor_id: string;
    description: string;
  }>({
    name: domain?.name || '',
    icon: domain?.icon || '📂',
    stack: domain?.stack || '',
    status: (domain?.status as 'active' | 'recruiting') || 'recruiting',
    supervisor_id: domain?.supervisor_id?.toString() || '',
    description: domain?.description || '',
  })

  // Liste des superviseurs depuis la DB
  const { data: supervisors } = useQuery({
    queryKey: ['admin-users', 'supervisors'],
    queryFn: () => adminApi.users({ role: 'supervisor' }),
  })

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-card p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[18px] font-semibold">{title}</h3>
          <button onClick={onClose} className="text-[20px] text-ink-500">✕</button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!form.name.trim()) return
            onSave({
              name: form.name.trim(),
              icon: form.icon.trim() || '📂',
              stack: form.stack.trim(),
              status: form.status,
              supervisor_id: form.supervisor_id ? Number(form.supervisor_id) : null,
              description: form.description.trim() || null,
            } as any)
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-[70px_1fr] gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 mb-1">Emoji</label>
              <input
                type="text"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                maxLength={4}
                className="w-full border border-border rounded-lg px-3 py-2 text-[18px] text-center"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 mb-1">Nom du domaine *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
                placeholder="Ex : Développement Mobile"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-ink-500 mb-1">Stack / Description courte</label>
            <input
              type="text"
              value={form.stack}
              onChange={(e) => setForm({ ...form, stack: e.target.value })}
              className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
              placeholder="Ex : Flutter · React Native · iOS"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 mb-1">Statut</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'recruiting' })}
                className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
              >
                <option value="recruiting">À recruter</option>
                <option value="active">Actif</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 mb-1">Superviseur</label>
              <select
                value={form.supervisor_id}
                onChange={(e) => setForm({ ...form, supervisor_id: e.target.value })}
                className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
              >
                <option value="">— Aucun —</option>
                {(supervisors || []).map((u: User) => (
                  <option key={u.id} value={u.id}>{u.full_name} ({u.email})</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-ink-500 mb-1">Description longue</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
              placeholder="Ce que l'apprenant va maîtriser dans ce domaine…"
            />
          </div>

          {!domain && (
            <p className="text-[11px] text-ink-500">
              💡 À la création, 12 phases vides seront auto-ajoutées. Tu pourras les éditer après.
            </p>
          )}

          <div className="flex gap-2 pt-3">
            <button type="button" onClick={onClose} className="tl-btn-outline btn-lift flex-1 text-[13px]">Annuler</button>
            <button type="submit" disabled={isPending} className="tl-btn-primary btn-lift flex-1 text-[13px] disabled:opacity-50">
              {isPending ? '…' : (domain ? 'Enregistrer' : 'Créer le domaine')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

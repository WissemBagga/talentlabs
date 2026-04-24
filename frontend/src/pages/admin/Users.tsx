import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'

const PER_PAGE = 50

export default function Users() {
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const qc = useQueryClient()

  // Reset page quand les filtres changent (sinon on peut finir sur une page vide)
  const resetOnFilter = <T,>(setter: (v: T) => void) => (v: T) => { setter(v); setPage(1) }

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', role, status, search, page],
    queryFn: () => adminApi.usersPaginated({
      role: role || undefined,
      status: status || undefined,
      q: search || undefined,
      page,
      per_page: PER_PAGE,
    }),
  })

  const users = data?.users || []
  const total = data?.total || 0
  const pages = data?.pages || 1

  const activate = useMutation({
    mutationFn: (id: number) => adminApi.activateSubscription(id, 30),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  })

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-6xl mx-auto">
        <h1 className="text-[22px] font-semibold mb-6">👥 Gestion utilisateurs {total > 0 && <span className="text-ink-500 text-[14px] font-normal">({total})</span>}</h1>
        <div className="flex gap-2 mb-4 flex-wrap">
          <input
            type="text"
            value={search}
            onChange={(e) => resetOnFilter(setSearch)(e.target.value)}
            placeholder="🔍 Rechercher (nom, email)…"
            className="border border-border rounded-lg px-3 py-2 text-[13px] flex-1 min-w-[200px]"
          />
          <select value={role} onChange={(e) => resetOnFilter(setRole)(e.target.value)} className="border border-border rounded-lg px-3 py-2 text-[13px]">
            <option value="">Tous les rôles</option>
            <option value="subscriber">Abonnés</option>
            <option value="supervisor">Superviseurs</option>
            <option value="admin">Admins</option>
          </select>
          <select value={status} onChange={(e) => resetOnFilter(setStatus)(e.target.value)} className="border border-border rounded-lg px-3 py-2 text-[13px]">
            <option value="">Tous statuts</option>
            <option value="active">Actifs</option>
            <option value="pending">En attente</option>
          </select>
        </div>

        {isLoading ? <Loading /> : (
          <>
            <div className="tl-card overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="text-ink-500 border-b border-border">
                    <th className="text-left py-2 px-2">Nom</th>
                    <th className="text-left py-2 px-2">Email</th>
                    <th className="text-left py-2 px-2">Rôle</th>
                    <th className="text-left py-2 px-2">Domaine</th>
                    <th className="text-left py-2 px-2">Abonnement</th>
                    <th className="text-left py-2 px-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-border hover:bg-gray-50">
                      <td className="py-2 px-2 font-medium">{u.full_name}</td>
                      <td className="py-2 px-2 text-ink-500">{u.email}</td>
                      <td className="py-2 px-2"><span className="text-[11px] px-2 py-0.5 rounded-md bg-gray-100">{u.role}</span></td>
                      <td className="py-2 px-2 text-ink-500">{u.main_domain?.name || '—'}</td>
                      <td className="py-2 px-2">
                        {u.subscription_active ? (
                          <span className="text-green-700 text-[11px] font-semibold">✓ Actif</span>
                        ) : (
                          <span className="text-amber-700 text-[11px]">En attente</span>
                        )}
                      </td>
                      <td className="py-2 px-2">
                        {!u.subscription_active && u.role === 'subscriber' && (
                          <button onClick={() => activate.mutate(u.id)} disabled={activate.isPending} className="text-[11px] bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded-md">
                            ✓ Activer 30j
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan={6} className="py-8 text-center text-ink-500">Aucun utilisateur trouvé</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {pages > 1 && (
              <div className="flex items-center justify-between mt-4 text-[13px]">
                <span className="text-ink-500">Page {page} / {pages} — {total} au total</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="px-3 py-1.5 border border-border rounded-md disabled:opacity-40"
                  >← Précédent</button>
                  <button
                    onClick={() => setPage((p) => Math.min(pages, p + 1))}
                    disabled={page >= pages}
                    className="px-3 py-1.5 border border-border rounded-md disabled:opacity-40"
                  >Suivant →</button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}

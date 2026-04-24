import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'
import type { Review } from '@/types'

export default function AdminReviews() {
  const [filter, setFilter] = useState<'all' | 'pending' | 'published'>('pending')
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const qc = useQueryClient()

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['admin-reviews', filter],
    queryFn: () =>
      adminApi.listReviews(filter === 'all' ? undefined : { status: filter }),
  })

  const approve = useMutation({
    mutationFn: (id: number) => adminApi.updateReview(id, { published: true }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-reviews'] })
      qc.invalidateQueries({ queryKey: ['public-reviews'] })
    },
  })
  const unpublish = useMutation({
    mutationFn: (id: number) => adminApi.updateReview(id, { published: false }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-reviews'] })
      qc.invalidateQueries({ queryKey: ['public-reviews'] })
    },
  })
  const remove = useMutation({
    mutationFn: (id: number) => adminApi.deleteReview(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-reviews'] })
      qc.invalidateQueries({ queryKey: ['public-reviews'] })
    },
  })

  const pendingCount = (reviews || []).filter((r) => !r.published).length
  const publishedCount = (reviews || []).filter((r) => r.published).length

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
          <h1 className="text-[22px] font-semibold">💬 Modération des commentaires</h1>
          {filter === 'all' && (reviews?.length || 0) > 0 && (
            <div className="text-[12px] text-ink-500">
              <span className="text-amber-700 font-semibold">{pendingCount}</span> en attente ·{' '}
              <span className="text-green-700 font-semibold">{publishedCount}</span> publiés
            </div>
          )}
        </div>

        <div className="flex gap-2 mb-4">
          {(['pending', 'published', 'all'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`text-[13px] px-3 py-2 rounded-lg border transition-colors ${
                filter === s
                  ? 'bg-ink-900 text-white border-ink-900'
                  : 'bg-white text-ink-500 border-border hover:bg-gray-50'
              }`}
            >
              {s === 'pending' ? '⏳ En attente' : s === 'published' ? '✓ Publiés' : 'Tous'}
            </button>
          ))}
        </div>

        {isLoading ? (
          <Loading />
        ) : !reviews || reviews.length === 0 ? (
          <div className="tl-card text-center text-ink-500 text-[14px]">
            Aucun commentaire dans cette catégorie.
          </div>
        ) : (
          <div className="tl-card p-0 overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-ink-500 border-b border-border text-[12px] uppercase tracking-wider">
                  <th className="text-left py-3 px-3 font-semibold">Auteur</th>
                  <th className="text-left py-3 px-3 font-semibold">Statut</th>
                  <th className="text-left py-3 px-3 font-semibold">Note</th>
                  <th className="text-left py-3 px-3 font-semibold">Message</th>
                  <th className="text-left py-3 px-3 font-semibold">Date</th>
                  <th className="text-right py-3 px-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <ReviewRow
                    key={r.id}
                    review={r}
                    expanded={expandedId === r.id}
                    onToggleExpand={() => setExpandedId(expandedId === r.id ? null : r.id)}
                    onApprove={() => approve.mutate(r.id)}
                    onUnpublish={() => unpublish.mutate(r.id)}
                    onDelete={() => {
                      if (confirm('Supprimer définitivement ce commentaire ?')) remove.mutate(r.id)
                    }}
                    busy={approve.isPending || unpublish.isPending || remove.isPending}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-[11px] text-ink-400 mt-4">
          💡 Dès que vous cliquez "Approuver", le commentaire apparaît automatiquement sur la Landing publique.
        </p>
      </section>
    </div>
  )
}

function ReviewRow({
  review,
  expanded,
  onToggleExpand,
  onApprove,
  onUnpublish,
  onDelete,
  busy,
}: {
  review: Review
  expanded: boolean
  onToggleExpand: () => void
  onApprove: () => void
  onUnpublish: () => void
  onDelete: () => void
  busy: boolean
}) {
  const date = review.created_at
    ? new Date(review.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—'
  const excerpt = review.content.length > 80 ? review.content.slice(0, 80) + '…' : review.content

  return (
    <>
      <tr className="border-b border-border hover:bg-gray-50 align-top">
        <td className="py-3 px-3">
          <div className="font-medium text-ink-900">{review.author_name}</div>
          {review.author_title && <div className="text-[11px] text-ink-500">{review.author_title}</div>}
        </td>
        <td className="py-3 px-3">
          {review.published ? (
            <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md bg-green-100 text-green-800">
              ✓ Publié
            </span>
          ) : (
            <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
              ⏳ En attente
            </span>
          )}
        </td>
        <td className="py-3 px-3 whitespace-nowrap" style={{ color: '#F59E0B', letterSpacing: 1 }}>
          {'★'.repeat(review.rating)}
          <span className="text-ink-300">{'★'.repeat(5 - review.rating)}</span>
        </td>
        <td className="py-3 px-3 text-ink-700 max-w-md">
          <button onClick={onToggleExpand} className="text-left hover:text-ink-900 cursor-pointer">
            {expanded ? review.content : excerpt}
            {review.content.length > 80 && (
              <span className="text-accent text-[11px] ml-1">{expanded ? '(réduire)' : '(voir tout)'}</span>
            )}
          </button>
        </td>
        <td className="py-3 px-3 text-ink-500 whitespace-nowrap">{date}</td>
        <td className="py-3 px-3 text-right whitespace-nowrap">
          <div className="inline-flex gap-1.5">
            {!review.published ? (
              <button
                onClick={onApprove}
                disabled={busy}
                className="text-[11px] bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 rounded-md font-medium disabled:opacity-50"
              >
                ✓ Approuver
              </button>
            ) : (
              <button
                onClick={onUnpublish}
                disabled={busy}
                className="text-[11px] bg-amber-500 hover:bg-amber-600 text-white px-2.5 py-1 rounded-md font-medium disabled:opacity-50"
              >
                Retirer
              </button>
            )}
            <button
              onClick={onDelete}
              disabled={busy}
              className="text-[11px] bg-white text-red-600 border border-red-200 hover:bg-red-50 px-2.5 py-1 rounded-md font-medium disabled:opacity-50"
            >
              Supprimer
            </button>
          </div>
        </td>
      </tr>
    </>
  )
}

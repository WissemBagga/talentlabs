import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cvApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading, Empty } from '@/components/ui/Loading'

export default function CVReview() {
  const qc = useQueryClient()
  const { data: cvs, isLoading } = useQuery({ queryKey: ['cv-review'], queryFn: cvApi.toReview })
  const [feedback, setFeedback] = useState<Record<number, string>>({})

  const send = useMutation({
    mutationFn: ({ id, text }: { id: number; text: string }) => cvApi.feedback(id, text),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cv-review'] })
      setFeedback({})
    },
  })

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-4xl mx-auto">
        <h1 className="text-[22px] font-semibold mb-2">CV à commenter</h1>
        <p className="text-[14px] text-ink-500 mb-6">Feedback obligatoire sous 72h pour aider les abonnés.</p>

        {isLoading ? <Loading /> : !cvs || cvs.length === 0 ? <Empty title="Aucun CV en attente" /> : (
          <div className="space-y-4">
            {cvs.map((c) => (
              <div key={c.id} className="tl-card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-[15px] font-semibold">{c.user?.full_name || 'Abonné'}</p>
                    <p className="text-[12px] text-ink-500">{c.original_filename}</p>
                    {c.description && <p className="text-[12px] text-ink-600 mt-2 italic">« {c.description} »</p>}
                  </div>
                  <div className="text-right">
                    {c.is_urgent && <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-md font-semibold block mb-1">URGENT</span>}
                    <p className="text-[11px] text-ink-500">Deadline : {new Date(c.deadline).toLocaleString('fr-FR')}</p>
                  </div>
                </div>
                <a href={c.cv_url} target="_blank" rel="noreferrer" className="text-accent text-[12px] mb-3 inline-block">📄 Ouvrir le CV</a>
                <textarea
                  placeholder="Ton feedback détaillé (structure, mots-clés, forces, points à améliorer...)"
                  rows={5}
                  value={feedback[c.id] || ''}
                  onChange={(e) => setFeedback({ ...feedback, [c.id]: e.target.value })}
                  className="w-full border border-border rounded-lg px-3 py-2 text-[13px] mt-2"
                />
                <button
                  onClick={() => send.mutate({ id: c.id, text: feedback[c.id] || '' })}
                  disabled={!feedback[c.id] || send.isPending}
                  className="tl-btn-primary mt-2 text-[13px]"
                >
                  {send.isPending ? 'Envoi…' : 'Envoyer le feedback'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

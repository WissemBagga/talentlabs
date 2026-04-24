import { useParams, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { offersApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'

export default function OfferDetail() {
  const { id } = useParams<{ id: string }>()
  const qc = useQueryClient()
  const { data: offer, isLoading } = useQuery({
    queryKey: ['offer', id],
    queryFn: () => offersApi.get(parseInt(id!)),
    enabled: !!id,
  })
  const appliedMut = useMutation({
    mutationFn: () => offersApi.markApplied(parseInt(id!)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['offer', id] }),
  })

  if (isLoading) return <div className="min-h-screen bg-bg"><DashboardHeader /><Loading /></div>
  if (!offer) return <div className="min-h-screen bg-bg"><DashboardHeader /><div className="p-12">Offre introuvable</div></div>

  const mailto = `mailto:${offer.contact_email}?subject=${encodeURIComponent(offer.email_subject_template || `Candidature ${offer.title} — via TalentLab`)}&body=${encodeURIComponent(offer.email_body_template || '')}`

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <article className="px-6 py-8 max-w-3xl mx-auto">
        <p className="text-[12px] text-ink-400 mb-3">
          <Link to="/dashboard/offers">Stages & emplois</Link>
          <span className="mx-2">/</span>
          <span className="text-ink-900">{offer.title}</span>
        </p>

        <div className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-accent-soft text-accent">{offer.type.toUpperCase()}</span>
            <span className="text-[11px] text-ink-400">{offer.applications_count} candidatures</span>
          </div>
          <h1 className="text-[26px] font-bold text-ink-900 mb-1">{offer.title}</h1>
          <p className="text-[14px] text-ink-500">{offer.company}</p>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-7">
          <div className="tl-card p-3"><p className="text-[11px] text-ink-500 mb-1">Lieu</p><p className="text-[13px] font-semibold">{offer.location || '—'}</p></div>
          <div className="tl-card p-3"><p className="text-[11px] text-ink-500 mb-1">Durée</p><p className="text-[13px] font-semibold">{offer.duration || '—'}</p></div>
          <div className="tl-card p-3"><p className="text-[11px] text-ink-500 mb-1">Rémunération</p><p className="text-[13px] font-semibold">{offer.remuneration || '—'}</p></div>
          <div className="tl-card p-3"><p className="text-[11px] text-ink-500 mb-1">Clôture</p><p className="text-[13px] font-semibold">{offer.closing_date || '—'}</p></div>
        </div>

        {offer.description && <>
          <h3 className="text-[16px] font-semibold mb-2">Description</h3>
          <p className="text-[14px] text-ink-600 leading-[1.7] mb-6 whitespace-pre-line">{offer.description}</p>
        </>}
        {offer.profile_required && <>
          <h3 className="text-[16px] font-semibold mb-2">Profil recherché</h3>
          <p className="text-[14px] text-ink-600 leading-[1.7] mb-6 whitespace-pre-line">{offer.profile_required}</p>
        </>}
        {offer.competencies && offer.competencies.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-7">
            {offer.competencies.map((c) => (
              <span key={c} className="text-[12px] px-3 py-1 rounded-md bg-gray-100 text-ink-600">{c}</span>
            ))}
          </div>
        )}

        <div className="tl-card border-2 border-accent mb-4">
          <h3 className="text-[16px] font-semibold mb-1">Postuler par email</h3>
          <p className="text-[13px] text-ink-500 mb-4">Envoie ton CV directement à la société. TalentLab n'intermédie pas.</p>
          <div className="bg-gray-50 rounded-lg p-3 mb-3">
            <p className="text-[11px] text-ink-500 mb-1">Email de contact</p>
            <p className="text-[13px] font-semibold">{offer.contact_email}</p>
            {offer.contact_name && <p className="text-[12px] text-ink-500 mt-2">Contact : {offer.contact_name} · {offer.contact_title}</p>}
          </div>
          {offer.email_body_template && (
            <div className="bg-gray-50 rounded-lg p-3 mb-4">
              <p className="text-[11px] text-ink-500 mb-1 uppercase font-semibold">Template suggéré</p>
              <pre className="text-[12px] text-ink-600 whitespace-pre-wrap font-sans leading-[1.5]">{offer.email_body_template}</pre>
            </div>
          )}
          <div className="flex gap-2">
            <a href={mailto} className="tl-btn-primary flex-1 text-center">Ouvrir dans mon app Email</a>
            <button onClick={() => appliedMut.mutate()} disabled={appliedMut.isPending} className="tl-btn-outline">J'ai postulé</button>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-card p-4 flex gap-3">
          <span className="text-[18px]">⚠️</span>
          <div>
            <p className="text-[13px] font-semibold text-yellow-900">TalentLab n'intermédie pas la candidature</p>
            <p className="text-[12px] text-yellow-800 leading-[1.5]">Tu postules directement. TalentLab ne garantit pas une réponse.</p>
          </div>
        </div>
      </article>
    </div>
  )
}

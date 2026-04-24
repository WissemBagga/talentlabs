import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '@/api/client'
import { offersApi } from '@/api/endpoints'
import PublicHeader from '@/components/layout/PublicHeader'
import Footer from '@/components/layout/Footer'
import { Loading } from '@/components/ui/Loading'
import type { Offer, OfferType } from '@/types'

function formatAge(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  const days = Math.floor((Date.now() - d.getTime()) / 86400000)
  if (days === 0) return "Aujourd'hui"
  if (days === 1) return 'Hier'
  if (days < 7) return `Il y a ${days} jours`
  if (days < 30) return `Il y a ${Math.floor(days / 7)} semaines`
  return `Il y a ${Math.floor(days / 30)} mois`
}

function formatDate(iso?: string | null): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

function getDomainGradient(domainName?: string | null): string {
  const map: Record<string, string> = {
    'Cybersécurité': 'linear-gradient(135deg, #DC2626, #7F1D1D)',
    'Data Science & IA': 'linear-gradient(135deg, #7C3AED, #4C1D95)',
    'Développement Web': 'linear-gradient(135deg, #2563EB, #1E3A8A)',
    'Agents IA Autonomes': 'linear-gradient(135deg, #059669, #065F46)',
    'Cloud & DevOps': 'linear-gradient(135deg, #0891B2, #164E63)',
    'Mobile': 'linear-gradient(135deg, #EA580C, #7C2D12)',
  }
  return map[domainName || ''] || 'linear-gradient(135deg, #6B7280, #374151)'
}

const TYPE_META: Record<OfferType, { emoji: string; label: string }> = {
  stage: { emoji: '📚', label: 'Stage' },
  pfe: { emoji: '🎓', label: 'Stage PFE' },
  stage_ete: { emoji: '☀️', label: "Stage d'été" },
  alternance: { emoji: '💼', label: 'Alternance' },
  cdi: { emoji: '🟢', label: 'CDI' },
  cdd: { emoji: '⏰', label: 'CDD' },
  freelance: { emoji: '🔧', label: 'Freelance' },
}

const REMOTE_LABEL: Record<string, string> = {
  full: '🏠 Remote complet',
  partial: '🏠 Remote partiel',
  no: '🏢 Présentiel',
}

export default function StageDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const qc = useQueryClient()
  const offerId = Number(id)
  const [copied, setCopied] = useState(false)

  const { data, isLoading, error } = useQuery({
    queryKey: ['offer', offerId],
    queryFn: () => api.get<{ offer: Offer }>(`/offers/${offerId}`).then((r) => r.data.offer),
    enabled: !isNaN(offerId),
  })

  const { data: allOffers } = useQuery({
    queryKey: ['offers', 'similar'],
    queryFn: () => offersApi.listArray(),
  })

  const applyMutation = useMutation({
    mutationFn: () => api.post(`/offers/${offerId}/applied`).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['offer', offerId] }),
  })

  if (isNaN(offerId)) {
    return (
      <div className="min-h-screen bg-bg">
        <PublicHeader />
        <div className="px-6 py-16 text-center">
          <p className="text-[14px] text-ink-500">ID d'offre invalide.</p>
          <Link to="/stages" className="tl-btn-outline btn-lift text-[13px] mt-4 inline-block">← Retour aux offres</Link>
        </div>
        <Footer />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg">
        <PublicHeader />
        <Loading />
        <Footer />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-bg">
        <PublicHeader />
        <div className="px-6 py-16 text-center">
          <div className="text-[48px] mb-3">😕</div>
          <p className="text-[16px] font-semibold text-ink-900 mb-2">Cette offre n'est plus disponible</p>
          <p className="text-[13px] text-ink-500 mb-5">Elle a peut-être été retirée ou pourvue.</p>
          <Link to="/stages" className="tl-btn-primary btn-lift text-[13px]">← Retour aux offres</Link>
        </div>
        <Footer />
      </div>
    )
  }

  const offer = data
  const meta = TYPE_META[offer.type] || TYPE_META.stage
  const domainName = offer.domain?.name
  const domainEmoji = offer.domain?.icon
  const tags = offer.tags || offer.competencies || []
  const requirements = offer.requirements || (offer.profile_required ? offer.profile_required.split('\n').filter(Boolean) : [])
  const similar = (allOffers || [])
    .filter((o) => o.id !== offer.id && (o.domain_id === offer.domain_id || o.type === offer.type))
    .slice(0, 3)

  const applyNow = () => {
    applyMutation.mutate()
    const subject = offer.email_subject_template || `Candidature — ${offer.title}`
    const body = offer.email_body_template || `Bonjour,\n\nJe me permets de postuler à votre offre "${offer.title}".\n\nCordialement,\n`
    window.location.href = `mailto:${offer.contact_email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shareText = encodeURIComponent(`${offer.title} — ${offer.company} · ${offer.location || ''}`)
  const shareUrl = encodeURIComponent(window.location.href)

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />

      {/* Retour */}
      <div className="max-w-6xl mx-auto px-6 md:px-8 py-4">
        <button
          onClick={() => nav('/stages')}
          className="text-[14px] hover:text-ink-900 flex items-center gap-1"
          style={{ color: '#525252' }}
        >
          ← Retour aux offres
        </button>
      </div>

      {/* Bannière */}
      <div
        className="h-[200px] w-full"
        style={{
          background: offer.company_logo_url
            ? `url(${offer.company_logo_url}) center/cover`
            : getDomainGradient(domainName),
        }}
        aria-hidden
      />

      <div className="max-w-6xl mx-auto px-6 md:px-8 py-8 grid grid-cols-1 md:grid-cols-[1fr_340px] gap-8">
        {/* Colonne principale */}
        <main>
          <div className="tl-card p-6 md:p-8">
            {/* En-tête */}
            <div className="flex items-start gap-4 mb-5">
              <div
                className="w-16 h-16 rounded-md flex items-center justify-center font-semibold text-[22px] shrink-0"
                style={{ background: '#F3F4F6', color: '#0A0A0A' }}
              >
                {offer.company_logo_url ? (
                  <img src={offer.company_logo_url} alt={offer.company} className="w-full h-full object-cover rounded-md" />
                ) : (
                  offer.company.charAt(0).toUpperCase()
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium mb-1" style={{ color: '#2563EB' }}>{offer.company}</p>
                <h1 className="text-[26px] md:text-[30px] font-semibold text-ink-900 leading-[1.2]" style={{ letterSpacing: '-0.5px' }}>
                  {offer.title}
                </h1>
              </div>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2.5 mb-6 text-[13px]">
              <span className="px-2.5 py-1 rounded-md text-[12px] font-semibold" style={{ background: '#F3F4F6', color: '#0A0A0A' }}>
                {meta.emoji} {meta.label}
              </span>
              {offer.location && <span className="text-ink-600">📍 {offer.location}</span>}
              {offer.duration && <span className="text-ink-600">⏱ {offer.duration}</span>}
              {offer.remote && REMOTE_LABEL[offer.remote] && <span className="text-ink-600">{REMOTE_LABEL[offer.remote]}</span>}
              {offer.remuneration ? (
                <span className="font-medium" style={{ color: '#059669' }}>💰 {offer.remuneration}</span>
              ) : (
                <span className="text-ink-500">💰 À négocier</span>
              )}
              {offer.start_date && <span className="text-ink-600">📅 Démarrage {formatDate(offer.start_date)}</span>}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <button
                onClick={applyNow}
                disabled={applyMutation.isPending}
                className="tl-btn-accent btn-lift text-[14px] px-7 py-3.5 font-semibold"
              >
                Postuler à cette offre →
              </button>
              <button
                onClick={() => alert('Fonctionnalité "Sauvegarder" à venir — demande un compte Pro.')}
                className="tl-btn-outline btn-lift text-[14px] px-6 py-3.5"
              >
                ☆ Sauvegarder
              </button>
            </div>

            {/* Partager */}
            <div className="flex items-center gap-3 mb-6 flex-wrap">
              <span className="text-[12px]" style={{ color: '#737373' }}>Partager :</span>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                target="_blank" rel="noreferrer"
                className="text-[12px] px-2 py-1 rounded border border-border hover:bg-gray-50"
                style={{ color: '#0A66C2' }}
              >
                LinkedIn
              </a>
              <a
                href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
                target="_blank" rel="noreferrer"
                className="text-[12px] px-2 py-1 rounded border border-border hover:bg-gray-50"
                style={{ color: '#25D366' }}
              >
                WhatsApp
              </a>
              <button
                onClick={copyLink}
                className="text-[12px] px-2 py-1 rounded border border-border hover:bg-gray-50 text-ink-600"
              >
                {copied ? '✓ Copié' : 'Copier le lien'}
              </button>
            </div>

            <div style={{ borderTop: '1px solid #F3F4F6' }} className="pt-6">
              {/* Description */}
              <h2 className="text-[22px] md:text-[24px] font-semibold text-ink-900 mb-3" style={{ letterSpacing: '-0.5px' }}>
                Le poste
              </h2>
              <h3 className="text-[14px] font-semibold text-ink-900 mb-2">Description</h3>
              <div className="text-[15px] leading-[1.7] mb-6 whitespace-pre-line" style={{ color: '#0A0A0A' }}>
                {offer.description || 'Aucune description fournie.'}
              </div>

              {/* Profil / Requirements */}
              {(requirements.length > 0 || offer.profile_required) && (
                <>
                  <h2 className="text-[22px] md:text-[24px] font-semibold text-ink-900 mb-3 mt-8" style={{ letterSpacing: '-0.5px' }}>
                    Profil recherché
                  </h2>
                  <h3 className="text-[14px] font-semibold text-ink-900 mb-2">Ce que tu dois avoir</h3>
                  {requirements.length > 0 ? (
                    <ul className="space-y-1.5 mb-5">
                      {requirements.map((r, i) => (
                        <li key={i} className="text-[14px] leading-[1.6] flex items-start gap-2">
                          <span className="shrink-0 mt-1" style={{ color: '#10B981' }}>✓</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[14px] leading-[1.7] whitespace-pre-line" style={{ color: '#525252' }}>
                      {offer.profile_required}
                    </p>
                  )}
                </>
              )}

              {/* Tags */}
              {tags.length > 0 && (
                <div className="mb-6">
                  <p className="text-[13px] text-ink-500 mb-2">Technologies :</p>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((t) => (
                      <span key={t} className="text-[12px] px-2.5 py-1 rounded" style={{ background: '#DBEAFE', color: '#1E40AF' }}>
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Entreprise */}
              <h2 className="text-[22px] md:text-[24px] font-semibold text-ink-900 mb-4 mt-8" style={{ letterSpacing: '-0.5px' }}>
                L'entreprise
              </h2>
              <div className="flex items-start gap-4 mb-4">
                <div
                  className="w-20 h-20 rounded-md flex items-center justify-center font-semibold text-[28px] shrink-0"
                  style={{ background: '#F3F4F6', color: '#0A0A0A' }}
                >
                  {offer.company_logo_url ? (
                    <img src={offer.company_logo_url} alt={offer.company} className="w-full h-full object-cover rounded-md" loading="lazy" />
                  ) : (
                    offer.company.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <p className="text-[18px] font-semibold text-ink-900 mb-1">
                    {offer.company}
                    {offer.country && (
                      <span className="ml-2 text-[13px] font-normal" style={{ color: '#525252' }}>
                        {offer.country === 'TN' ? '🇹🇳' : offer.country === 'FR' ? '🇫🇷' : offer.country === 'CA' ? '🇨🇦' : ''}
                      </span>
                    )}
                  </p>
                  {offer.company_description && (
                    <p className="text-[14px] leading-[1.6] mb-2" style={{ color: '#525252' }}>
                      {offer.company_description}
                    </p>
                  )}
                  {offer.company_website && (
                    <a
                      href={offer.company_website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[13px] hover:underline inline-flex items-center gap-1"
                      style={{ color: '#2563EB' }}
                    >
                      🌐 Site web
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M7 17L17 7M7 7h10v10" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>

              {/* Re-CTA postuler */}
              <button
                onClick={applyNow}
                disabled={applyMutation.isPending}
                className="tl-btn-accent btn-lift text-[14px] px-7 py-3.5 font-semibold mt-4"
              >
                Postuler à cette offre →
              </button>
            </div>
          </div>
        </main>

        {/* Sidebar */}
        <aside className="space-y-4 md:sticky md:top-5 md:self-start">
          {/* Récap */}
          <div className="tl-card p-5">
            <p className="text-[14px] font-semibold text-ink-900 mb-3 flex items-center gap-2">📋 Récap</p>
            <div className="space-y-2 text-[13px]">
              <RecapRow label="Type" value={`${meta.emoji} ${meta.label}`} />
              {offer.location && <RecapRow label="Lieu" value={`📍 ${offer.location}`} />}
              {offer.duration && <RecapRow label="Durée" value={offer.duration} />}
              <RecapRow
                label="Rémunération"
                value={offer.remuneration ? `💰 ${offer.remuneration}` : 'À négocier'}
                valueColor={offer.remuneration ? '#059669' : '#737373'}
              />
              {offer.remote && REMOTE_LABEL[offer.remote] && <RecapRow label="Remote" value={REMOTE_LABEL[offer.remote]} />}
              {offer.start_date && <RecapRow label="Démarrage" value={formatDate(offer.start_date)} />}
              {domainName && <RecapRow label="Domaine" value={`${domainEmoji || ''} ${domainName}`} />}
              <RecapRow label="Candidatures" value={`${offer.applications_count || 0}`} />
              <RecapRow label="Vues" value={`${offer.views_count || 0}`} />
            </div>
          </div>

          {/* Contact */}
          <div className="tl-card p-5">
            <p className="text-[14px] font-semibold text-ink-900 mb-3 flex items-center gap-2">📧 Contact recruteur</p>
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center font-semibold text-[14px]"
                style={{ background: '#DBEAFE', color: '#1E40AF' }}
              >
                {(offer.contact_name || offer.company).charAt(0).toUpperCase()}
              </div>
              <div>
                {offer.contact_name && <p className="text-[13px] font-medium text-ink-900">{offer.contact_name}</p>}
                {offer.contact_title && <p className="text-[11px] text-ink-500">{offer.contact_title}</p>}
              </div>
            </div>
            <a
              href={`mailto:${offer.contact_email}`}
              className="text-[13px] break-all hover:underline"
              style={{ color: '#2563EB' }}
            >
              {offer.contact_email}
            </a>
          </div>

          {/* Similar offers */}
          {similar.length > 0 && (
            <div className="tl-card p-5">
              <p className="text-[14px] font-semibold text-ink-900 mb-3">Offres similaires</p>
              <div className="space-y-3">
                {similar.map((s) => {
                  const sMeta = TYPE_META[s.type] || TYPE_META.stage
                  return (
                    <Link
                      key={s.id}
                      to={`/stages/${s.id}`}
                      className="block p-3 rounded-lg border border-border hover:bg-gray-50 no-underline text-inherit"
                    >
                      <p className="text-[13px] font-semibold text-ink-900 leading-[1.4] mb-1">{s.title}</p>
                      <p className="text-[11px]" style={{ color: '#525252' }}>
                        📍 {s.location || '—'} · {sMeta.label}
                        {s.remuneration ? ` · ${s.remuneration}` : ''}
                      </p>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </aside>
      </div>

      <Footer />
    </div>
  )
}

function RecapRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div className="flex justify-between gap-2">
      <span style={{ color: '#737373' }}>{label}</span>
      <span className="font-medium text-right" style={{ color: valueColor || '#0A0A0A' }}>{value}</span>
    </div>
  )
}

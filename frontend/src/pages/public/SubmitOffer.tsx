import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { domainsApi, publicApi, offersApi } from '@/api/endpoints'
import PublicHeader from '@/components/layout/PublicHeader'
import Footer from '@/components/layout/Footer'
import type { Country, OfferType } from '@/types'

const COUNTRY_OPTIONS: { value: Country; label: string; flag: string }[] = [
  { value: 'TN', label: 'Tunisie', flag: '🇹🇳' },
  { value: 'FR', label: 'France', flag: '🇫🇷' },
  { value: 'CA', label: 'Canada', flag: '🇨🇦' },
]

const TYPE_OPTIONS: { value: OfferType; label: string }[] = [
  { value: 'pfe', label: 'Stage PFE' },
  { value: 'stage', label: 'Stage classique' },
  { value: 'stage_ete', label: "Stage d'été" },
  { value: 'alternance', label: 'Alternance' },
  { value: 'cdi', label: 'CDI' },
  { value: 'cdd', label: 'CDD' },
  { value: 'freelance', label: 'Freelance' },
]

export default function SubmitOffer() {
  const nav = useNavigate()
  const [sent, setSent] = useState<{ offerId: number } | null>(null)
  const [err, setErr] = useState<string | null>(null)

  // Company autocomplete
  const [companyQuery, setCompanyQuery] = useState('')
  const { data: companyMatches } = useQuery({
    queryKey: ['companies-search', companyQuery],
    queryFn: () => offersApi.searchCompanies(companyQuery),
    enabled: companyQuery.length >= 2,
    staleTime: 30000,
  })

  const { data: domains } = useQuery({ queryKey: ['domains'], queryFn: domainsApi.list })

  const [form, setForm] = useState({
    company: '',
    company_website: '',
    company_description: '',
    country: 'TN' as Country,
    title: '',
    type: 'pfe' as OfferType,
    domain_id: '' as string | number,
    location: '',
    duration: '',
    remuneration: '',
    description: '',
    profile_required: '',
    tags: '',
    contact_email: '',
    contact_name: '',
    contact_title: '',
  })

  const update = <K extends keyof typeof form>(key: K, v: typeof form[K]) =>
    setForm((f) => ({ ...f, [key]: v }))

  const submit = useMutation({
    mutationFn: () =>
      publicApi.submitOffer({
        title: form.title.trim(),
        type: form.type,
        company: form.company.trim(),
        company_website: form.company_website.trim() || undefined,
        company_description: form.company_description.trim() || undefined,
        country: form.country,
        location: form.location.trim() || undefined,
        duration: form.duration.trim() || undefined,
        remuneration: form.remuneration.trim() || undefined,
        description: form.description.trim() || undefined,
        profile_required: form.profile_required.trim() || undefined,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        contact_email: form.contact_email.trim(),
        contact_name: form.contact_name.trim() || undefined,
        contact_title: form.contact_title.trim() || undefined,
        domain_id: form.domain_id ? Number(form.domain_id) : undefined,
      }),
    onSuccess: (res) => {
      setSent({ offerId: res.offer_id })
      setErr(null)
    },
    onError: (e: any) => {
      setErr(e?.response?.data?.error || 'Erreur lors de la soumission.')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.company.trim() || !form.contact_email.trim()) {
      setErr('Champs requis : Titre, Société, Email contact.')
      return
    }
    submit.mutate()
  }

  if (sent) {
    return (
      <div className="min-h-screen bg-bg">
        <PublicHeader />
        <div className="max-w-xl mx-auto px-6 py-20 text-center">
          <div className="text-[64px] mb-4">🎉</div>
          <h1 className="text-[28px] md:text-[32px] font-semibold text-ink-900 mb-3" style={{ letterSpacing: '-0.8px' }}>
            Merci, votre offre a été soumise !
          </h1>
          <p className="text-[15px] text-ink-600 leading-[1.7] mb-6">
            Elle sera publiée après validation par notre équipe (sous 24h max).
            Vous recevrez les candidatures directement sur <strong className="text-ink-900">{form.contact_email}</strong>.
          </p>

          <div
            className="rounded-card p-6 mb-8"
            style={{ background: '#EFF6FF', border: '1px solid #DBEAFE' }}
          >
            <p className="text-[14px] font-semibold text-ink-900 mb-2">💡 Vous voulez gérer vos offres ?</p>
            <p className="text-[13px] text-ink-600 leading-[1.6] mb-4">
              Créez un compte entreprise pour : publier plusieurs offres, voir le tableau de bord des candidatures,
              modifier/supprimer vos offres, télécharger la liste des candidats.
            </p>
            <Link to="/register" className="tl-btn-accent btn-lift text-[13px] inline-block">
              Créer un compte entreprise →
            </Link>
          </div>

          <div className="flex gap-3 justify-center">
            <button
              onClick={() => {
                setSent(null)
                setForm({ ...form, title: '', description: '', profile_required: '', tags: '', remuneration: '' })
              }}
              className="tl-btn-outline btn-lift text-[13px]"
            >
              Publier une autre offre
            </button>
            <Link to="/stages" className="tl-btn-primary btn-lift text-[13px] inline-block">
              Retour aux offres
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />

      {/* Hero */}
      <section className="bg-white px-6 md:px-8 pt-14 pb-10 text-center border-b border-border">
        <span
          className="inline-block text-[12px] font-medium px-4 py-1.5 rounded-full mb-4"
          style={{ background: '#EFF6FF', color: '#2563EB' }}
        >
          💼 Publier une offre
        </span>
        <h1 className="text-[32px] md:text-[40px] font-semibold text-ink-900 mb-3" style={{ letterSpacing: '-1px' }}>
          Votre entreprise recrute ? <span style={{ color: '#2563EB' }}>Publiez gratuitement.</span>
        </h1>
        <p className="text-[15px] md:text-[16px] text-ink-600 max-w-2xl mx-auto leading-[1.6]">
          Publication gratuite · Validation sous 24h · Accès à une communauté d'étudiants IT tunisiens motivés.<br />
          Pas besoin de créer un compte — mais c'est disponible si vous voulez gérer plusieurs offres.
        </p>
      </section>

      {/* Formulaire */}
      <section className="px-6 md:px-8 py-10 max-w-3xl mx-auto">
        <button
          onClick={() => nav('/stages')}
          className="text-[13px] mb-6 hover:text-ink-900"
          style={{ color: '#525252' }}
        >
          ← Retour aux offres
        </button>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Bloc entreprise */}
          <div className="tl-card">
            <h3 className="text-[16px] font-semibold text-ink-900 mb-1">Votre entreprise</h3>
            <p className="text-[12px] text-ink-500 mb-4">Si vous êtes déjà dans notre base, l'offre sera rattachée à votre fiche.</p>

            <div className="space-y-3">
              <div className="relative">
                <Label>Nom de la société *</Label>
                <input
                  type="text"
                  value={form.company}
                  onChange={(e) => { update('company', e.target.value); setCompanyQuery(e.target.value) }}
                  required
                  maxLength={200}
                  className={inputCls}
                  placeholder="Ex : Sofrecom Tunisia"
                />
                {companyQuery.length >= 2 && companyMatches && companyMatches.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto z-10">
                    {companyMatches.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => { update('company', c.name); update('country', c.country); setCompanyQuery('') }}
                        className="w-full text-left px-3 py-2 text-[13px] hover:bg-gray-50 border-b border-border last:border-0"
                      >
                        <span className="font-medium">{c.name}</span>
                        <span className="text-[11px] text-ink-500 ml-2">· {c.country === 'TN' ? '🇹🇳' : c.country === 'FR' ? '🇫🇷' : '🇨🇦'}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <Label>Pays *</Label>
                <div className="flex gap-2 flex-wrap">
                  {COUNTRY_OPTIONS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => update('country', c.value)}
                      className={`text-[13px] px-4 py-2 rounded-lg border transition-colors ${
                        form.country === c.value
                          ? 'bg-ink-900 text-white border-ink-900'
                          : 'bg-white text-ink-600 border-border hover:bg-gray-50'
                      }`}
                    >
                      {c.flag} {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <Label>Site web (optionnel)</Label>
                  <input
                    type="url"
                    value={form.company_website}
                    onChange={(e) => update('company_website', e.target.value)}
                    maxLength={400}
                    className={inputCls}
                    placeholder="https://…"
                  />
                </div>
                <div>
                  <Label>Description courte (optionnel)</Label>
                  <input
                    type="text"
                    value={form.company_description}
                    onChange={(e) => update('company_description', e.target.value)}
                    maxLength={200}
                    className={inputCls}
                    placeholder="Ex : ESN filiale du groupe Orange"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bloc offre */}
          <div className="tl-card">
            <h3 className="text-[16px] font-semibold text-ink-900 mb-4">Détails de l'offre</h3>

            <div className="space-y-3">
              <div>
                <Label>Titre du poste *</Label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  required
                  maxLength={250}
                  className={inputCls}
                  placeholder="Ex : Pentester Junior — Stage PFE"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <Label>Type *</Label>
                  <select value={form.type} onChange={(e) => update('type', e.target.value as OfferType)} className={inputCls} required>
                    {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Domaine IT</Label>
                  <select value={form.domain_id} onChange={(e) => update('domain_id', e.target.value)} className={inputCls}>
                    <option value="">— Sélectionner —</option>
                    {(domains || []).map((d) => <option key={d.id} value={d.id}>{d.icon} {d.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <Label>Ville</Label>
                  <input type="text" value={form.location} onChange={(e) => update('location', e.target.value)} maxLength={150} className={inputCls} placeholder="Tunis, Paris, Montréal…" />
                </div>
                <div>
                  <Label>Durée</Label>
                  <input type="text" value={form.duration} onChange={(e) => update('duration', e.target.value)} maxLength={50} className={inputCls} placeholder="6 mois, CDI, 2 mois…" />
                </div>
                <div>
                  <Label>Rémunération</Label>
                  <input type="text" value={form.remuneration} onChange={(e) => update('remuneration', e.target.value)} maxLength={100} className={inputCls} placeholder="1200 TND/mois, 45 k€/an…" />
                </div>
              </div>

              <div>
                <Label>Description du poste</Label>
                <textarea
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  rows={5}
                  maxLength={3000}
                  className={inputCls + ' resize-none'}
                  placeholder="Missions, environnement de travail, équipe, outils utilisés…"
                />
              </div>

              <div>
                <Label>Profil recherché</Label>
                <textarea
                  value={form.profile_required}
                  onChange={(e) => update('profile_required', e.target.value)}
                  rows={4}
                  maxLength={1500}
                  className={inputCls + ' resize-none'}
                  placeholder="Formation, compétences techniques, niveau d'expérience, langues…"
                />
              </div>

              <div>
                <Label>Tags / Technologies (séparés par virgules)</Label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => update('tags', e.target.value)}
                  className={inputCls}
                  placeholder="Python, React, AWS, Kubernetes"
                />
                {form.tags && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {form.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 12).map((t) => (
                      <span key={t} className="text-[11px] px-2 py-0.5 rounded" style={{ background: '#DBEAFE', color: '#1E40AF' }}>
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bloc contact */}
          <div className="tl-card">
            <h3 className="text-[16px] font-semibold text-ink-900 mb-1">Contact pour les candidatures</h3>
            <p className="text-[12px] text-ink-500 mb-4">Les candidats vous contacteront directement sur cet email.</p>

            <div className="space-y-3">
              <div>
                <Label>Email contact *</Label>
                <input
                  type="email"
                  value={form.contact_email}
                  onChange={(e) => update('contact_email', e.target.value)}
                  required
                  maxLength={200}
                  className={inputCls}
                  placeholder="recrutement@entreprise.com"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <Label>Nom du recruteur (optionnel)</Label>
                  <input type="text" value={form.contact_name} onChange={(e) => update('contact_name', e.target.value)} maxLength={150} className={inputCls} placeholder="Prénom Nom" />
                </div>
                <div>
                  <Label>Poste du recruteur (optionnel)</Label>
                  <input type="text" value={form.contact_title} onChange={(e) => update('contact_title', e.target.value)} maxLength={150} className={inputCls} placeholder="Talent Acquisition Lead" />
                </div>
              </div>
            </div>
          </div>

          {err && (
            <div className="rounded-lg p-3 text-[13px]" style={{ background: '#FEE2E2', color: '#991B1B', border: '1px solid #FCA5A5' }}>
              ⚠️ {err}
            </div>
          )}

          {/* Submit */}
          <div className="flex flex-col md:flex-row gap-3 justify-between items-center">
            <p className="text-[12px] text-ink-500">
              En soumettant, vous acceptez que l'offre soit publiée après validation de notre équipe.
            </p>
            <button
              type="submit"
              disabled={submit.isPending}
              className="tl-btn-accent btn-lift text-[14px] px-7 py-3 disabled:opacity-60 whitespace-nowrap font-semibold"
            >
              {submit.isPending ? 'Envoi…' : 'Publier mon offre →'}
            </button>
          </div>
        </form>

        {/* Account CTA */}
        <div
          className="mt-8 rounded-card p-5 flex flex-col md:flex-row gap-4 items-start md:items-center"
          style={{ background: '#ECFDF5', border: '1px solid #D1FAE5' }}
        >
          <div className="text-[32px] shrink-0">👔</div>
          <div className="flex-1">
            <p className="text-[14px] font-semibold text-ink-900 mb-1">Vous publiez plusieurs offres ?</p>
            <p className="text-[13px] text-ink-600 leading-[1.6]">
              Créez un compte entreprise pour gérer vos offres, voir les candidatures et accéder à des statistiques.
            </p>
          </div>
          <Link to="/register" className="tl-btn-primary btn-lift text-[13px] inline-block shrink-0">
            Créer un compte
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}

const inputCls = 'w-full px-3 py-2.5 text-[14px] border border-border rounded-lg bg-white focus:outline-none focus:border-accent'

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-1.5">
      {children}
    </label>
  )
}

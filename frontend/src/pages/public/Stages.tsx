import { useEffect, useMemo, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { offersApi, domainsApi } from '@/api/endpoints'
import PublicHeader from '@/components/layout/PublicHeader'
import Footer from '@/components/layout/Footer'
import { Loading } from '@/components/ui/Loading'
import type { Offer, OfferType, Country, Domain } from '@/types'

// ───────── helpers ─────────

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

const TYPE_ORDER: OfferType[] = ['pfe', 'stage_ete', 'stage', 'alternance', 'cdi', 'cdd', 'freelance']

const COUNTRY_META: Record<Country, { flag: string; label: string }> = {
  TN: { flag: '🇹🇳', label: 'Tunisie' },
  FR: { flag: '🇫🇷', label: 'France' },
  CA: { flag: '🇨🇦', label: 'Canada' },
}

const CITIES_BY_COUNTRY: Record<Country, string[]> = {
  TN: ['Tunis', 'Ariana', 'Sfax', 'Sousse', 'Monastir', 'Nabeul', 'Bizerte', 'Gabès', 'Remote'],
  FR: ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Nantes', 'Lille', 'Remote'],
  CA: ['Montréal', 'Québec', 'Toronto', 'Ottawa', 'Vancouver', 'Remote'],
}

// Debounce hook
function useDebounced<T>(value: T, delay = 300): T {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return v
}

// ───────── composant principal ─────────

export default function Stages() {
  const [sp, setSp] = useSearchParams()

  const [search, setSearch] = useState(sp.get('q') || '')
  const [country, setCountry] = useState<Country | null>((sp.get('country') as Country) || null)
  const [cityInput, setCityInput] = useState(sp.get('ville') || 'Partout')
  const [selectedType, setSelectedType] = useState<OfferType | null>((sp.get('type') as OfferType) || null)
  const [selectedDomains, setSelectedDomains] = useState<number[]>([])
  const [paidOnly, setPaidOnly] = useState(false)
  const [sortBy, setSortBy] = useState<'recent' | 'old' | 'apps'>('recent')
  const [page, setPage] = useState(1)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const debouncedSearch = useDebounced(search, 350)

  // Reset page quand filtres changent
  useEffect(() => { setPage(1) }, [debouncedSearch, country, cityInput, selectedType, sortBy])

  const queryParams = useMemo(() => ({
    page,
    per_page: 20,
    ...(selectedType ? { type: selectedType } : {}),
    ...(country ? { country } : {}),
    ...(cityInput && cityInput !== 'Partout' ? { city: cityInput } : {}),
    ...(debouncedSearch ? { q: debouncedSearch } : {}),
    sort: sortBy,
  }), [page, selectedType, country, cityInput, debouncedSearch, sortBy])

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['offers', 'paginated', queryParams],
    queryFn: () => offersApi.list(queryParams),
    placeholderData: keepPreviousData,
  })

  const { data: domains } = useQuery({
    queryKey: ['domains'],
    queryFn: domainsApi.list,
  })

  const offers = data?.offers || []

  // Filtrage client additionnel pour les filtres qui ne sont pas en serveur (domaines multi, rémunération)
  const filtered = useMemo(() => {
    let r = offers
    if (paidOnly) r = r.filter((o) => !!o.remuneration)
    if (selectedDomains.length > 0) {
      r = r.filter((o) => o.domain_id && selectedDomains.includes(o.domain_id))
    }
    return r
  }, [offers, paidOnly, selectedDomains])

  const total = data?.total || 0
  const totalPages = data?.pages || 1

  const updateUrl = () => {
    const p = new URLSearchParams()
    if (search) p.set('q', search)
    if (country) p.set('country', country)
    if (cityInput !== 'Partout') p.set('ville', cityInput)
    if (selectedType) p.set('type', selectedType)
    setSp(p)
  }

  const resetAll = () => {
    setSearch('')
    setCountry(null)
    setCityInput('Partout')
    setSelectedType(null)
    setSelectedDomains([])
    setPaidOnly(false)
    setSortBy('recent')
    setPage(1)
    setSp(new URLSearchParams())
  }

  const availableCities = country ? CITIES_BY_COUNTRY[country] : Array.from(new Set(Object.values(CITIES_BY_COUNTRY).flat()))

  const activeFilters =
    (country ? 1 : 0) +
    (cityInput !== 'Partout' ? 1 : 0) +
    (selectedDomains.length > 0 ? 1 : 0) +
    (paidOnly ? 1 : 0) +
    (debouncedSearch ? 1 : 0)

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />

      {/* Hero */}
      <section className="bg-white px-6 md:px-8 pt-14 pb-10 text-center border-b border-border">
        <h1 className="text-[32px] md:text-[40px] font-semibold text-ink-900 mb-3" style={{ letterSpacing: '-1px' }}>
          Trouve le stage qui te fait <span style={{ color: '#2563EB' }}>monter en compétences</span>
        </h1>
        <p className="text-[15px] md:text-[16px] text-ink-600 max-w-2xl mx-auto mb-6 leading-[1.6]">
          Stages, PFE et alternances validés par des ingénieurs tunisiens actifs.<br />
          <strong>{total}</strong> offre{total > 1 ? 's' : ''} active{total > 1 ? 's' : ''} · Tunisie, France, Canada.
        </p>

        {/* Barre de recherche */}
        <form
          onSubmit={(e) => { e.preventDefault(); updateUrl() }}
          className="max-w-3xl mx-auto flex flex-col md:flex-row gap-2"
        >
          <div className="flex-1 relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden
            >
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Titre du poste, technologie, entreprise…"
              className="w-full pl-10 pr-3 py-3 text-[14px] border border-border rounded-lg bg-white focus:outline-none focus:border-accent"
            />
          </div>
          <select
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            className="px-3 py-3 text-[14px] border border-border rounded-lg bg-white focus:outline-none focus:border-accent md:min-w-[160px]"
          >
            <option value="Partout">Partout</option>
            {availableCities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button
            type="submit"
            className="tl-btn-primary btn-lift text-[14px] px-7 py-3 whitespace-nowrap"
          >
            Rechercher
          </button>
        </form>

        {/* Boutons Pays */}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => setCountry(null)}
            className={`text-[13px] px-4 py-1.5 rounded-[20px] border transition-colors ${
              !country ? 'bg-ink-900 text-white border-ink-900' : 'bg-white text-ink-600 border-border hover:bg-gray-50'
            }`}
          >
            🌍 Tous pays
          </button>
          {(['TN', 'FR', 'CA'] as Country[]).map((c) => {
            const active = country === c
            return (
              <button
                key={c}
                onClick={() => setCountry(c)}
                className={`text-[13px] px-4 py-1.5 rounded-[20px] border transition-colors ${
                  active ? 'bg-ink-900 text-white border-ink-900' : 'bg-white text-ink-600 border-border hover:bg-gray-50'
                }`}
              >
                {COUNTRY_META[c].flag} {COUNTRY_META[c].label}
              </button>
            )
          })}
          <Link
            to="/stages/soumettre"
            className="text-[13px] px-4 py-1.5 rounded-[20px] font-medium btn-lift ml-auto hidden md:inline-block"
            style={{ background: '#2563EB', color: '#FFFFFF' }}
          >
            + Publier une offre
          </Link>
        </div>
      </section>

      {/* Type pills sticky */}
      <div className="bg-white border-b border-border sticky top-[56px] z-10">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-3 overflow-x-auto">
          <div className="flex gap-2 whitespace-nowrap">
            <button
              onClick={() => setSelectedType(null)}
              className={`text-[13px] px-4 py-2 rounded-[20px] border transition-colors ${
                selectedType === null ? 'bg-ink-900 text-white border-ink-900' : 'bg-white text-ink-600 border-border hover:bg-gray-50'
              }`}
            >
              ✅ Tous
            </button>
            {TYPE_ORDER.map((t) => {
              const active = selectedType === t
              return (
                <button
                  key={t}
                  onClick={() => setSelectedType(t)}
                  className={`text-[13px] px-4 py-2 rounded-[20px] border transition-colors ${
                    active ? 'bg-ink-900 text-white border-ink-900' : 'bg-white text-ink-600 border-border hover:bg-gray-50'
                  }`}
                >
                  {TYPE_META[t].emoji} {TYPE_META[t].label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 2 colonnes */}
      <div className="max-w-6xl mx-auto px-6 md:px-8 py-6 grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
        {/* Sidebar desktop */}
        <aside className="hidden md:block">
          <div className="tl-card sticky top-[120px] max-h-[calc(100vh-140px)] overflow-y-auto">
            <FiltersPanel
              domains={domains || []}
              selectedDomains={selectedDomains} setSelectedDomains={setSelectedDomains}
              paidOnly={paidOnly} setPaidOnly={setPaidOnly}
              onClearAll={resetAll}
            />
          </div>
        </aside>

        {/* Liste */}
        <main>
          <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
            <h2 className="text-[20px] font-semibold text-ink-900">
              {isFetching ? '…' : total} offre{total > 1 ? 's' : ''} trouvée{total > 1 ? 's' : ''}
            </h2>
            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 text-[13px] border border-border rounded-lg bg-white focus:outline-none focus:border-accent"
                aria-label="Trier par"
              >
                <option value="recent">Plus récentes</option>
                <option value="old">Plus anciennes</option>
                <option value="apps">Plus de candidatures</option>
              </select>
              <a
                href="https://wa.me/21620647916?text=Bonjour%20Karim%2C%20je%20veux%20cr%C3%A9er%20une%20alerte%20pour%20les%20nouvelles%20offres"
                target="_blank"
                rel="noreferrer"
                className="text-[13px] flex items-center gap-1 hover:text-ink-900"
                style={{ color: '#525252' }}
              >
                🔔 Alerte email
              </a>
            </div>
          </div>

          {isLoading ? (
            <Loading />
          ) : filtered.length === 0 ? (
            <EmptyState onReset={resetAll} />
          ) : (
            <>
              <div className="flex flex-col gap-3">
                {filtered.map((o) => <OfferCard key={o.id} offer={o} />)}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-1 mt-8 flex-wrap">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1.5 text-[13px] border border-border rounded-lg bg-white disabled:opacity-40 hover:bg-gray-50"
                  >
                    ‹ Précédent
                  </button>
                  {paginationRange(page, totalPages).map((p, i) =>
                    p === '...' ? (
                      <span key={i} className="px-2 text-ink-400">…</span>
                    ) : (
                      <button
                        key={i}
                        onClick={() => setPage(p as number)}
                        className={`w-9 h-9 text-[13px] rounded-lg ${
                          p === page ? 'bg-ink-900 text-white' : 'bg-white text-ink-600 border border-border hover:bg-gray-50'
                        }`}
                      >
                        {p}
                      </button>
                    ),
                  )}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1.5 text-[13px] border border-border rounded-lg bg-white disabled:opacity-40 hover:bg-gray-50"
                  >
                    Suivant ›
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile filters FAB */}
      <div className="md:hidden fixed bottom-5 right-5 z-20 flex flex-col gap-2">
        <Link
          to="/stages/soumettre"
          className="tl-btn-primary btn-lift flex items-center gap-2 px-5 py-3 rounded-full shadow-lg text-center"
        >
          + Publier une offre
        </Link>
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="tl-btn-outline btn-lift flex items-center gap-2 px-5 py-3 rounded-full shadow-lg bg-white"
        >
          🔧 Filtres{activeFilters > 0 && ` (${activeFilters})`}
        </button>
      </div>

      {/* Mobile filters modal */}
      {mobileFiltersOpen && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-black bg-opacity-50 flex items-end"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="bg-white w-full max-h-[85vh] overflow-y-auto rounded-t-2xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4 sticky top-0 bg-white pb-3 border-b border-border">
              <h3 className="text-[18px] font-semibold">Filtres</h3>
              <button onClick={() => setMobileFiltersOpen(false)} className="text-[20px] text-ink-500">✕</button>
            </div>
            <FiltersPanel
              domains={domains || []}
              selectedDomains={selectedDomains} setSelectedDomains={setSelectedDomains}
              paidOnly={paidOnly} setPaidOnly={setPaidOnly}
              onClearAll={resetAll}
            />
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="tl-btn-primary btn-lift w-full mt-4"
            >
              Voir les {total} offres
            </button>
          </div>
        </div>
      )}

      <AlertEmailSection />

      <Footer />
    </div>
  )
}

// ───────── sous-composants ─────────

function paginationRange(current: number, total: number): (number | '...')[] {
  const delta = 1
  const range: (number | '...')[] = []
  const rangeStart = Math.max(2, current - delta)
  const rangeEnd = Math.min(total - 1, current + delta)

  range.push(1)
  if (rangeStart > 2) range.push('...')
  for (let i = rangeStart; i <= rangeEnd; i++) range.push(i)
  if (rangeEnd < total - 1) range.push('...')
  if (total > 1) range.push(total)
  return range
}

function FiltersPanel({
  domains,
  selectedDomains, setSelectedDomains,
  paidOnly, setPaidOnly,
  onClearAll,
}: {
  domains: Domain[]
  selectedDomains: number[]
  setSelectedDomains: (v: number[]) => void
  paidOnly: boolean
  setPaidOnly: (v: boolean) => void
  onClearAll: () => void
}) {
  const toggleDomain = (id: number) => {
    setSelectedDomains(selectedDomains.includes(id) ? selectedDomains.filter((x) => x !== id) : [...selectedDomains, id])
  }

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="mb-5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-2">{title}</p>
      {children}
    </div>
  )

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-[16px] font-semibold text-ink-900">Filtres</h3>
        <button onClick={onClearAll} className="text-[12px] font-medium" style={{ color: '#2563EB' }}>
          Tout effacer
        </button>
      </div>

      <Section title="Rémunération">
        <label className="flex items-center gap-2 text-[13px] cursor-pointer hover:text-ink-900">
          <input type="checkbox" checked={paidOnly} onChange={(e) => setPaidOnly(e.target.checked)} className="w-4 h-4 accent-accent" />
          Rémunération divulguée
        </label>
      </Section>

      <Section title="Domaine">
        <div className="space-y-1.5 max-h-52 overflow-y-auto">
          {domains.map((d) => (
            <label key={d.id} className="flex items-center gap-2 text-[13px] cursor-pointer hover:text-ink-900">
              <input
                type="checkbox"
                checked={selectedDomains.includes(d.id)}
                onChange={() => toggleDomain(d.id)}
                className="w-4 h-4 accent-accent"
              />
              <span>{d.icon}</span>
              <span>{d.name}</span>
            </label>
          ))}
        </div>
      </Section>
    </div>
  )
}

function OfferCard({ offer }: { offer: Offer }) {
  const meta = TYPE_META[offer.type] || TYPE_META.stage
  const domainName = offer.domain?.name
  const tags = offer.tags || offer.competencies || []
  const country = (offer.country || 'TN') as Country
  const countryMeta = COUNTRY_META[country]

  return (
    <Link
      to={`/stages/${offer.id}`}
      className="tl-card-hover block bg-white border border-border rounded-card overflow-hidden no-underline text-inherit"
    >
      <div
        className="relative h-[140px]"
        style={{
          background: offer.company_logo_url ? `url(${offer.company_logo_url}) center/cover` : getDomainGradient(domainName),
        }}
      >
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white flex items-center justify-center text-[16px] hover:text-amber-500"
          aria-label="Sauvegarder"
          title="Sauvegarder (à venir)"
        >
          ☆
        </button>
        {countryMeta && (
          <span
            className="absolute top-3 left-3 text-[11px] font-semibold px-2 py-1 rounded-md flex items-center gap-1"
            style={{ background: 'rgba(255,255,255,0.92)', color: '#0A0A0A', backdropFilter: 'blur(4px)' }}
          >
            <span className="text-[14px]">{countryMeta.flag}</span> {countryMeta.label}
          </span>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-center gap-2.5 mb-2">
          <div
            className="w-8 h-8 rounded-md flex items-center justify-center font-semibold text-[12px]"
            style={{ background: '#F3F4F6', color: '#0A0A0A' }}
          >
            {offer.company_logo_url ? (
              <img src={offer.company_logo_url} alt="" className="w-full h-full object-cover rounded-md" loading="lazy" />
            ) : (
              offer.company.charAt(0).toUpperCase()
            )}
          </div>
          <span className="text-[14px] font-medium text-ink-900">{offer.company}</span>
          <span className="text-[11px] ml-auto" style={{ color: '#737373' }}>{formatAge(offer.created_at)}</span>
        </div>

        <h3 className="text-[17px] font-semibold text-ink-900 mb-2.5 leading-[1.4]">{offer.title}</h3>

        <div className="flex flex-wrap gap-2.5 mb-3 text-[13px]" style={{ color: '#525252' }}>
          <span className="px-2 py-1 rounded text-[11px] font-medium" style={{ background: '#F3F4F6' }}>
            {meta.emoji} {meta.label}
          </span>
          {offer.location && <span>📍 {offer.location}</span>}
          {offer.duration && <span>⏱ {offer.duration}</span>}
          {offer.remuneration ? (
            <span className="font-medium" style={{ color: '#059669' }}>💰 {offer.remuneration}</span>
          ) : (
            <span style={{ color: '#737373' }}>💰 À négocier</span>
          )}
        </div>

        {offer.description && (
          <p
            className="text-[13px] mb-3 leading-[1.6]"
            style={{
              color: '#525252',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {offer.description}
          </p>
        )}

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {tags.slice(0, 5).map((t) => (
              <span key={t} className="text-[11px] px-2 py-0.5 rounded" style={{ background: '#DBEAFE', color: '#1E40AF' }}>
                #{t}
              </span>
            ))}
          </div>
        )}

        <div className="text-[11px]" style={{ color: '#737373' }}>
          {offer.applications_count || 0} candidature{(offer.applications_count || 0) > 1 ? 's' : ''}
          {offer.views_count ? ` · ${offer.views_count} vue${offer.views_count > 1 ? 's' : ''}` : ''}
        </div>
      </div>
    </Link>
  )
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="tl-card text-center py-16">
      <div className="text-[60px] mb-4">🔍</div>
      <h3 className="text-[18px] font-semibold text-ink-900 mb-2">Aucune offre ne correspond à tes critères</h3>
      <p className="text-[14px] text-ink-500 max-w-md mx-auto mb-6 leading-[1.6]">
        Essaie d'assouplir tes filtres, ou crée une alerte pour être notifié quand une offre correspondante est publiée.
      </p>
      <button onClick={onReset} className="tl-btn-primary btn-lift text-[14px] px-5 py-2.5">
        Réinitialiser les filtres
      </button>
    </div>
  )
}

function AlertEmailSection() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  return (
    <section className="px-6 md:px-8 py-12" style={{ background: '#F3F4F6' }}>
      <div className="max-w-2xl mx-auto text-center tl-card p-8 md:p-12">
        <h2 className="text-[22px] md:text-[26px] font-semibold text-ink-900 mb-2" style={{ letterSpacing: '-0.5px' }}>
          Pas encore trouvé ce que tu cherches ?
        </h2>
        <p className="text-[14px] text-ink-500 mb-6 leading-[1.6]">
          Crée une alerte email. On te prévient dès qu'une nouvelle offre matche tes critères.
        </p>
        {sent ? (
          <div className="text-[14px] font-medium" style={{ color: '#059669' }}>
            ✓ Merci ! Nous te contacterons dès qu'une offre correspondra.
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (email.trim()) {
                window.open(
                  `https://wa.me/21620647916?text=${encodeURIComponent(
                    `Bonjour Karim, je veux créer une alerte offres pour : ${email}`,
                  )}`,
                  '_blank',
                )
                setSent(true)
              }
            }}
            className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ton@email.tn"
              required
              className="flex-1 px-3 py-2.5 text-[14px] border border-border rounded-lg bg-white focus:outline-none focus:border-accent"
            />
            <button type="submit" className="tl-btn-primary btn-lift text-[14px] px-5 py-2.5 whitespace-nowrap">
              Créer mon alerte
            </button>
          </form>
        )}
        <p className="text-[11px] mt-4" style={{ color: '#737373' }}>Tu peux te désinscrire à tout moment.</p>
      </div>
    </section>
  )
}

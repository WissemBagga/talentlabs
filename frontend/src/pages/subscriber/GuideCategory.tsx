import { useMemo, useState } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { guidesApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'
import type { GuideCategory as GuideCat } from '@/types'

const META: Record<GuideCat, { emoji: string; title: string; subtitle: string; gradient: string; accent: string }> = {
  prompts: {
    emoji: '🤖',
    title: 'Prompts IA',
    subtitle: 'Prompts prêts à l\'emploi — code, debug, doc, performance, sécu.',
    gradient: 'linear-gradient(135deg, #2563EB, #1E40AF)',
    accent: '#2563EB',
  },
  rapports: {
    emoji: '📝',
    title: 'Rapports Professionnels',
    subtitle: 'Templates de rapports pentest, PFE, executive summary, incident.',
    gradient: 'linear-gradient(135deg, #059669, #047857)',
    accent: '#059669',
  },
  cv: {
    emoji: '📄',
    title: 'CV & Candidature',
    subtitle: 'CV ATS, lettres de motivation, LinkedIn, candidature internationale.',
    gradient: 'linear-gradient(135deg, #DC2626, #991B1B)',
    accent: '#DC2626',
  },
}

export default function GuideCategoryPage() {
  const { category } = useParams<{ category: string }>()
  const [search, setSearch] = useState('')

  if (!category || !(category in META)) {
    return <Navigate to="/dashboard/guides" replace />
  }
  const cat = category as GuideCat
  const meta = META[cat]

  const { data: guides, isLoading } = useQuery({
    queryKey: ['guides', cat],
    queryFn: () => guidesApi.list(cat),
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return guides || []
    return (guides || []).filter((g) =>
      g.title.toLowerCase().includes(q) ||
      (g.subtitle || '').toLowerCase().includes(q) ||
      (g.tags || []).some((t) => t.toLowerCase().includes(q))
    )
  }, [guides, search])

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />

      {/* Hero */}
      <div
        className="h-[180px] flex items-center"
        style={{ background: meta.gradient }}
      >
        <div className="max-w-5xl mx-auto w-full px-6">
          <Link to="/dashboard/guides" className="text-white/80 text-[12px] hover:text-white no-underline">
            ← Tous les guides
          </Link>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[44px]">{meta.emoji}</span>
            <div>
              <h1 className="text-white text-[26px] md:text-[30px] font-semibold leading-[1.2]" style={{ letterSpacing: '-0.6px' }}>
                {meta.title}
              </h1>
              <p className="text-white/90 text-[13px] mt-1">{meta.subtitle}</p>
            </div>
          </div>
        </div>
      </div>

      <section className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
          <p className="text-[13px] text-ink-500">
            {isLoading ? 'Chargement…' : `${filtered.length} guide${filtered.length > 1 ? 's' : ''} disponible${filtered.length > 1 ? 's' : ''}`}
          </p>
          <input
            type="text"
            placeholder="Rechercher un guide…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="tl-input text-[13px]"
            style={{ minWidth: 280 }}
          />
        </div>

        {isLoading ? <Loading /> : filtered.length === 0 ? (
          <div className="tl-card text-center py-12">
            <div className="text-[40px] mb-2">🔍</div>
            <p className="text-[14px] text-ink-900 font-medium">Aucun guide trouvé</p>
            <p className="text-[12px] text-ink-500 mt-1">Essaie un autre mot-clé ou reviens plus tard.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((g) => (
              <Link
                key={g.id}
                to={`/dashboard/guides/${cat}/${g.slug}`}
                className="tl-card tl-card-hover no-underline text-inherit block"
              >
                <div className="flex items-start gap-3">
                  <span
                    className="w-11 h-11 rounded-lg flex items-center justify-center text-[22px] flex-shrink-0"
                    style={{ background: `${meta.accent}15` }}
                  >
                    {g.emoji || meta.emoji}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[15px] font-semibold text-ink-900 mb-1 leading-[1.3]">{g.title}</h3>
                    {g.subtitle && (
                      <p className="text-[12px] leading-[1.55]" style={{ color: '#525252' }}>{g.subtitle}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-[11px]" style={{ color: '#737373' }}>
                      {g.reading_time && <span>⏱ {g.reading_time} min</span>}
                      {g.tags && g.tags.length > 0 && (
                        <span className="truncate">🏷 {g.tags.slice(0, 3).join(' · ')}</span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { guidesApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'
import type { GuideCategory } from '@/types'

const CATEGORIES: {
  key: GuideCategory
  emoji: string
  title: string
  subtitle: string
  gradient: string
  accent: string
}[] = [
  {
    key: 'prompts',
    emoji: '🤖',
    title: 'Prompts IA',
    subtitle: 'Des dizaines de prompts prêts à l\'emploi pour coder, debugger, documenter et accélérer tes projets avec ChatGPT, Claude ou Gemini.',
    gradient: 'linear-gradient(135deg, #2563EB, #1E40AF)',
    accent: '#2563EB',
  },
  {
    key: 'rapports',
    emoji: '📝',
    title: 'Rapports Professionnels',
    subtitle: 'Rédige des rapports de pentest, PFE, audits et livrables clients qui ont l\'air d\'avoir été écrits par un consultant senior.',
    gradient: 'linear-gradient(135deg, #059669, #047857)',
    accent: '#059669',
  },
  {
    key: 'cv',
    emoji: '📄',
    title: 'CV & Candidature',
    subtitle: 'Des CV qui passent les filtres ATS, lettres de motivation, profils LinkedIn — compatibles Tunisie, France, Canada.',
    gradient: 'linear-gradient(135deg, #DC2626, #991B1B)',
    accent: '#DC2626',
  },
]

export default function Guides() {
  const { data: all, isLoading } = useQuery({
    queryKey: ['guides', 'all'],
    queryFn: () => guidesApi.list(),
  })

  const countFor = (cat: GuideCategory) => (all || []).filter((g) => g.category === cat).length

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />

      <section className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <span
            className="inline-block text-[11px] font-semibold uppercase tracking-wider mb-2"
            style={{ color: '#2563EB' }}
          >
            📚 Ressources Premium
          </span>
          <h1 className="text-[30px] md:text-[34px] font-semibold text-ink-900 mb-2 leading-[1.2]" style={{ letterSpacing: '-0.8px' }}>
            Guides pour aller plus vite
          </h1>
          <p className="text-[15px] text-ink-600 leading-[1.6] max-w-2xl">
            Prompts IA, templates de rapports et modèles de CV préparés par nos superviseurs.
            Mis à jour régulièrement — utilise-les librement dans tes projets et candidatures.
          </p>
        </div>

        {isLoading ? <Loading /> : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CATEGORIES.map((cat) => {
              const count = countFor(cat.key)
              return (
                <Link
                  key={cat.key}
                  to={`/dashboard/guides/${cat.key}`}
                  className="tl-card tl-card-hover no-underline text-inherit block overflow-hidden p-0"
                >
                  <div
                    className="h-[120px] flex items-center justify-center text-[56px]"
                    style={{ background: cat.gradient }}
                    aria-hidden
                  >
                    <span>{cat.emoji}</span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: cat.accent }}>
                        {cat.key}
                      </p>
                      <span
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-md"
                        style={{ background: `${cat.accent}1A`, color: cat.accent }}
                      >
                        {count} guide{count > 1 ? 's' : ''}
                      </span>
                    </div>
                    <h2 className="text-[17px] font-semibold text-ink-900 mb-2">{cat.title}</h2>
                    <p className="text-[13px] leading-[1.55]" style={{ color: '#525252' }}>
                      {cat.subtitle}
                    </p>
                    <p className="text-[12px] mt-4 font-medium" style={{ color: cat.accent }}>
                      Explorer →
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        <div className="mt-10 tl-card bg-[#FAFAFA]">
          <p className="text-[12px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#525252' }}>
            💡 Conseil
          </p>
          <p className="text-[14px] text-ink-900 leading-[1.6]">
            Ces guides sont des <strong>accélérateurs</strong>, pas des substituts à la réflexion.
            Comprends d'abord ton problème, puis utilise le guide le plus proche et adapte-le à ton contexte.
            Les recruteurs et clients repèrent les copiés-collés mécaniques — personnalise toujours.
          </p>
        </div>
      </section>
    </div>
  )
}

import { useParams, Link } from 'react-router-dom'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { phasesApi } from '@/api/endpoints'
import ProjectCard from '@/components/cards/ProjectCard'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading, Empty } from '@/components/ui/Loading'

type Tab = 'projects' | 'certifications' | 'youtube' | 'labs'

export default function PhaseView() {
  const { id } = useParams<{ id: string }>()
  const [tab, setTab] = useState<Tab>('projects')
  const { data, isLoading } = useQuery({
    queryKey: ['phase', id],
    queryFn: () => phasesApi.get(parseInt(id!)),
    enabled: !!id,
  })

  if (isLoading) return <div className="min-h-screen bg-bg"><DashboardHeader /><Loading /></div>
  if (!data) return <div className="min-h-screen bg-bg"><DashboardHeader /><Empty title="Phase introuvable" /></div>

  const { phase, domain, projects, certifications, youtube_channels, labs } = data
  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'projects', label: 'Projets', count: projects.length },
    { key: 'certifications', label: 'Certifications', count: certifications.length },
    { key: 'youtube', label: 'Chaînes YouTube', count: youtube_channels.length },
    { key: 'labs', label: 'Labs pratiques', count: labs.length },
  ]

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-7xl mx-auto">
        <p className="text-[12px] text-ink-400 mb-3">
          <Link to="/dashboard" className="hover:text-ink-600">Domaines</Link>
          <span className="mx-2">/</span>
          <Link to={`/dashboard/domaines/${domain.slug}`} className="hover:text-ink-600">{domain.name}</Link>
          <span className="mx-2">/</span>
          <span className="text-ink-900">Phase {phase.position}</span>
        </p>

        <div className="flex gap-3 items-center mb-4">
          <div className="w-9 h-9 bg-accent-soft text-accent rounded-full flex items-center justify-center text-[14px] font-semibold">{phase.position}</div>
          <h1 className="text-[22px] font-semibold text-ink-900">{phase.title || '[à remplir]'}</h1>
        </div>
        {phase.description && <p className="text-[14px] text-ink-600 leading-[1.6] mb-6 max-w-3xl">{phase.description}</p>}

        <div className="flex gap-6 border-b border-border mb-6">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
                    className={`pb-2 text-[14px] ${tab === t.key ? 'text-ink-900 font-semibold border-b-2 border-ink-900 -mb-[1px]' : 'text-ink-500'}`}>
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        {tab === 'projects' && (
          projects.length === 0
            ? <Empty title="Aucun projet pour le moment" subtitle="Le Superviseur prépare le contenu." />
            : <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{projects.map((p) => <ProjectCard key={p.id} project={p} />)}</div>
        )}

        {tab === 'certifications' && (
          certifications.length === 0 ? <Empty title="Aucune certification" /> :
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {certifications.map((c) => (
              <div key={c.id} className="tl-card">
                <p className="text-[15px] font-semibold text-ink-900 mb-1">{c.name}</p>
                <p className="text-[12px] text-ink-500 mb-2">{c.organism} {c.is_free && '· Gratuit'}</p>
                {c.url && <a href={c.url} target="_blank" rel="noreferrer" className="text-accent text-[12px]">Visiter →</a>}
              </div>
            ))}
          </div>
        )}

        {tab === 'youtube' && (
          youtube_channels.length === 0 ? <Empty title="Aucune chaîne recommandée" /> :
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {youtube_channels.map((y) => (
              <div key={y.id} className="tl-card">
                <p className="text-[15px] font-semibold text-ink-900 mb-1">{y.name}</p>
                {y.description && <p className="text-[12px] text-ink-500 mb-2">{y.description}</p>}
                {y.url && <a href={y.url} target="_blank" rel="noreferrer" className="text-accent text-[12px]">Visiter →</a>}
              </div>
            ))}
          </div>
        )}

        {tab === 'labs' && (
          labs.length === 0 ? <Empty title="Aucun lab pour le moment" /> :
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {labs.map((l) => (
              <div key={l.id} className="tl-card">
                <p className="text-[15px] font-semibold text-ink-900 mb-1">{l.name}</p>
                <p className="text-[12px] text-ink-500 mb-2">{l.description} {l.pricing && `· ${l.pricing}`}</p>
                {l.url && <a href={l.url} target="_blank" rel="noreferrer" className="text-accent text-[12px]">Visiter →</a>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

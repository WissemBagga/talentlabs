import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { domainsApi } from '@/api/endpoints'
import PhaseCard from '@/components/cards/PhaseCard'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'

export default function DomainView() {
  const { slug } = useParams<{ slug: string }>()
  const { data, isLoading } = useQuery({
    queryKey: ['domain', slug],
    queryFn: () => domainsApi.get(slug!),
    enabled: !!slug,
  })

  if (isLoading) return <div className="min-h-screen bg-bg"><DashboardHeader /><Loading /></div>
  if (!data) return <div className="min-h-screen bg-bg"><DashboardHeader /><div className="p-12 text-center">Domaine introuvable</div></div>

  const { domain, phases } = data

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-7xl mx-auto">
        <p className="text-[12px] text-ink-400 mb-3">
          <Link to="/dashboard" className="hover:text-ink-600">Domaines</Link>
          <span className="mx-2">/</span>
          <span className="text-ink-900">{domain.name}</span>
        </p>

        <div className="flex gap-5 items-start mb-7">
          <div className="tl-emoji-56">{domain.icon}</div>
          <div className="flex-1">
            <h1 className="text-[28px] font-bold text-ink-900 mb-1">{domain.name}</h1>
            <p className="text-[14px] text-ink-600">{domain.stack}</p>
          </div>
          <div className="text-right">
            <p className="text-[12px] text-ink-500">Superviseur</p>
            <p className="text-[14px] font-semibold text-ink-900">{domain.supervisor_name || 'À recruter'}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-8">
          <div className="tl-card"><p className="text-[12px] text-ink-500 mb-1">Phases</p><p className="text-[24px] font-bold">{domain.phases_count}</p></div>
          <div className="tl-card"><p className="text-[12px] text-ink-500 mb-1">Projets</p><p className="text-[24px] font-bold">{domain.projects_count}</p></div>
          <div className="tl-card"><p className="text-[12px] text-ink-500 mb-1">Statut</p><p className="text-[14px] font-semibold">{domain.status === 'active' ? 'Ouvert' : 'En préparation'}</p></div>
          <div className="tl-card"><p className="text-[12px] text-ink-500 mb-1">Membres</p><p className="text-[24px] font-bold">{domain.members_count}</p></div>
        </div>

        <h2 className="text-[20px] font-semibold text-ink-900 mb-4">Les {phases.length} phases</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {phases.map((p) => <PhaseCard key={p.id} phase={p} />)}
        </div>
      </section>
    </div>
  )
}

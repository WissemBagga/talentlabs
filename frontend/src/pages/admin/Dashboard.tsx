import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { adminApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({ queryKey: ['admin-stats'], queryFn: adminApi.stats })

  if (isLoading || !stats) return <div className="min-h-screen bg-bg"><DashboardHeader /><Loading /></div>

  const cards = [
    { label: 'Total users', value: stats.users.total, subtitle: `+${stats.users.new_week} cette semaine`, color: 'from-blue-50 to-blue-100 border-blue-200' },
    { label: 'Revenus/mois', value: `${stats.business.revenue_month_tnd} TND`, subtitle: `${stats.users.active_subs} actifs`, color: 'from-green-50 to-green-100 border-green-200' },
    { label: 'Superviseurs', value: `${stats.users.supervisors}/16`, subtitle: `${16 - stats.users.supervisors} à recruter`, color: 'from-purple-50 to-purple-100 border-purple-200' },
    { label: 'Projets', value: stats.content.projects, subtitle: `${stats.content.published_projects} publiés`, color: 'from-orange-50 to-orange-100 border-orange-200' },
    { label: 'À valider', value: stats.users.pending, subtitle: 'Paiements D17', color: 'from-red-50 to-red-100 border-red-200' },
  ]

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-7xl mx-auto">
        <h1 className="text-[22px] font-semibold mb-6">📊 Vue d'ensemble</h1>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
          {cards.map((c) => (
            <div key={c.label} className={`bg-gradient-to-br ${c.color} border rounded-card p-4`}>
              <p className="text-[11px] text-ink-600 font-semibold uppercase tracking-wider mb-1">{c.label}</p>
              <p className="text-[22px] font-bold text-ink-900">{c.value}</p>
              <p className="text-[11px] text-ink-500 mt-1">{c.subtitle}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="tl-card">
            <h3 className="text-[15px] font-semibold mb-3">Structure contenu</h3>
            <div className="space-y-2 text-[13px]">
              <div className="flex justify-between"><span className="text-ink-500">Domaines</span><span className="font-semibold">{stats.content.domains}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">Phases</span><span className="font-semibold">{stats.content.phases}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">Projets totaux</span><span className="font-semibold">{stats.content.projects}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">Projets publiés</span><span className="font-semibold text-green-700">{stats.content.published_projects}</span></div>
            </div>
          </div>
          <div className="tl-card">
            <h3 className="text-[15px] font-semibold mb-3">Activité</h3>
            <div className="space-y-2 text-[13px]">
              <div className="flex justify-between"><span className="text-ink-500">Offres actives</span><span className="font-semibold">{stats.business.active_offers}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">CV en attente feedback</span><span className="font-semibold text-amber-700">{stats.business.pending_cvs}</span></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link to="/admin/users" className="tl-btn-outline text-center">Gérer users</Link>
          <Link to="/admin/content" className="tl-btn-outline text-center">Gérer contenu</Link>
          <Link to="/admin/offers" className="tl-btn-outline text-center">Gérer offres</Link>
          <a href="https://wa.me/21620647916" target="_blank" rel="noreferrer" className="tl-btn-outline text-center">WhatsApp Karim</a>
        </div>
      </section>
    </div>
  )
}

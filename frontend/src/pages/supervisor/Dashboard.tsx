import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { domainsApi, cvApi } from '@/api/endpoints'
import { useAuthStore } from '@/store/auth'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'

export default function SupervisorDashboard() {
  const user = useAuthStore((s) => s.user)
  const { data: domains } = useQuery({ queryKey: ['domains'], queryFn: domainsApi.list })
  const { data: cvs } = useQuery({ queryKey: ['cv-review'], queryFn: cvApi.toReview })
  const myDomain = domains?.find((d) => d.supervisor_id === user?.id)

  if (!domains) return <div className="min-h-screen bg-bg"><DashboardHeader /><Loading /></div>

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-6xl mx-auto">
        <h1 className="text-[22px] font-semibold mb-2">Tableau de bord Superviseur</h1>
        <p className="text-[14px] text-ink-500 mb-6">Bienvenue {user?.full_name}</p>

        {myDomain ? (
          <div className="tl-card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 mb-6">
            <div className="flex items-center gap-4">
              <div className="tl-emoji-42">{myDomain.icon}</div>
              <div className="flex-1">
                <p className="text-[11px] text-purple-700 font-semibold uppercase">Mon domaine supervisé</p>
                <h2 className="text-[20px] font-semibold text-ink-900">{myDomain.name}</h2>
                <p className="text-[12px] text-ink-600">{myDomain.phases_count} phases · {myDomain.projects_count} projets · {myDomain.members_count} abonnés</p>
              </div>
              <Link to={`/dashboard/domaines/${myDomain.slug}`} className="tl-btn-accent text-[12px]">Voir →</Link>
            </div>
          </div>
        ) : (
          <div className="tl-card mb-6"><p className="text-[13px] text-ink-500">Aucun domaine assigné pour le moment. Contacte Karim.</p></div>
        )}

        <div className="grid grid-cols-4 gap-3 mb-8">
          <div className="bg-white border border-border rounded-lg p-4"><p className="text-[12px] text-ink-500 mb-1">CV à commenter</p><p className="text-[22px] font-bold">{cvs?.length || 0}</p></div>
          <div className="bg-white border border-border rounded-lg p-4"><p className="text-[12px] text-ink-500 mb-1">Phases</p><p className="text-[22px] font-bold">{myDomain?.phases_count || 0}</p></div>
          <div className="bg-white border border-border rounded-lg p-4"><p className="text-[12px] text-ink-500 mb-1">Projets</p><p className="text-[22px] font-bold">{myDomain?.projects_count || 0}</p></div>
          <div className="bg-white border border-border rounded-lg p-4"><p className="text-[12px] text-ink-500 mb-1">Abonnés</p><p className="text-[22px] font-bold">{myDomain?.members_count || 0}</p></div>
        </div>

        <h3 className="text-[16px] font-semibold mb-3">CV en attente de feedback</h3>
        {!cvs || cvs.length === 0 ? (
          <p className="text-[13px] text-ink-400 italic">Aucun CV en attente.</p>
        ) : (
          <div className="space-y-2">
            {cvs.slice(0, 5).map((c) => (
              <Link key={c.id} to="/supervisor/cv" className="tl-card flex justify-between items-center no-underline text-inherit">
                <div>
                  <p className="text-[14px] font-semibold">{c.user?.full_name || 'Abonné'}</p>
                  <p className="text-[11px] text-ink-500">{c.original_filename} · deadline {new Date(c.deadline).toLocaleDateString('fr-FR')}</p>
                </div>
                {c.is_urgent && <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-md font-semibold">URGENT</span>}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

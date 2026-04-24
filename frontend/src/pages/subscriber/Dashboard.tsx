import { useQuery } from '@tanstack/react-query'
import { domainsApi } from '@/api/endpoints'
import { useAuthStore } from '@/store/auth'
import DomainCard from '@/components/cards/DomainCard'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'

export default function SubscriberDashboard() {
  const user = useAuthStore((s) => s.user)
  const { data: domains, isLoading } = useQuery({ queryKey: ['domains'], queryFn: domainsApi.list })

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-7xl mx-auto">
        <h1 className="text-[22px] font-semibold text-ink-900 mb-1">Bienvenue {user?.first_name}</h1>
        <p className="text-[14px] text-ink-500 mb-6">Choisis UN domaine IT qui te passionne. On t'accompagne pour y devenir excellent.</p>

        {/* Quick stats user */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="bg-white border border-border rounded-lg p-4">
            <p className="text-[12px] text-ink-500 mb-1">Ton domaine principal</p>
            <p className="text-[15px] font-semibold text-ink-900">{user?.main_domain?.name || 'Non défini'}</p>
          </div>
          <div className="bg-white border border-border rounded-lg p-4">
            <p className="text-[12px] text-ink-500 mb-1">Abonnement</p>
            <p className="text-[15px] font-semibold text-ink-900">
              {user?.subscription_active ? `Pro — expire ${user.subscription_expires_at?.slice(0,10)}` : 'Gratuit'}
            </p>
          </div>
          <div className="bg-white border border-border rounded-lg p-4">
            <p className="text-[12px] text-ink-500 mb-1">Accès</p>
            <p className="text-[15px] font-semibold text-ink-900">16 domaines disponibles</p>
          </div>
        </div>

        {isLoading ? <Loading /> : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {domains?.map((d) => <DomainCard key={d.id} domain={d} basePath="/dashboard/domaines" />)}
          </div>
        )}
      </section>
    </div>
  )
}

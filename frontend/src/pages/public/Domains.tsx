import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { domainsApi } from '@/api/endpoints'
import DomainCard from '@/components/cards/DomainCard'
import PublicHeader from '@/components/layout/PublicHeader'
import Footer from '@/components/layout/Footer'
import { Loading } from '@/components/ui/Loading'

const fadeUp = (delay = 0, reduced: boolean | null | undefined = false) =>
  reduced
    ? { initial: false as const, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0 } }
    : { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.6, delay, ease: 'easeOut' as const } }

export default function Domains() {
  const reduced = useReducedMotion()
  const { data: domains, isLoading } = useQuery({ queryKey: ['domains'], queryFn: domainsApi.list })
  const [filter, setFilter] = useState<'all' | 'active' | 'recruiting'>('all')

  const allDomains = domains || []
  const activeCount = allDomains.filter((d) => d.status === 'active').length
  const recruitingCount = allDomains.length - activeCount
  const filtered =
    filter === 'all'
      ? allDomains
      : allDomains.filter((d) => (filter === 'active' ? d.status === 'active' : d.status !== 'active'))

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pt-20 pb-16 text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(219, 234, 254, 0.5) 0%, rgba(219, 234, 254, 0) 60%)',
          }}
        />
        <div className="relative max-w-4xl mx-auto">
          <span
            className="inline-block text-[12px] font-medium px-4 py-1.5 rounded-full mb-5"
            style={{ background: '#EFF6FF', color: '#2563EB' }}
          >
            16 domaines IT
          </span>
          <h1 className="tl-h1 text-[40px] md:text-[56px] text-ink-900 mb-5">
            Choisis UN domaine.<br />
            <span style={{ color: '#2563EB' }}>Deviens excellent</span>.
          </h1>
          <p className="text-[16px] md:text-[18px] text-ink-600 max-w-2xl mx-auto leading-[1.6]">
            16 domaines, 4 actifs aujourd'hui, 12 en recrutement de superviseur. Tous mènent à du concret : projets, portfolio, entretien.
          </p>
        </div>
      </section>

      {/* Tabs + grille */}
      <section className="px-6 pb-24 max-w-7xl mx-auto">
        <motion.div {...fadeUp(0, reduced)} className="flex flex-wrap gap-2 mb-3" role="tablist">
          {[
            { id: 'all', label: `Tous (${allDomains.length})` },
            { id: 'active', label: `Actifs (${activeCount})` },
            { id: 'recruiting', label: `Recrutement (${recruitingCount})` },
          ].map((t) => {
            const active = filter === t.id
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(t.id as any)}
                className={`text-[13px] px-4 py-2 rounded-lg border transition-colors ${
                  active ? 'bg-ink-900 text-white border-ink-900' : 'bg-white text-ink-600 border-border hover:bg-gray-50'
                }`}
              >
                {t.label}
              </button>
            )
          })}
        </motion.div>
        <p className="text-[12px] text-ink-400 mb-6">{filtered.length} domaines affichés</p>

        {isLoading ? (
          <Loading />
        ) : (
          <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((d) => (
                <motion.div
                  key={d.id}
                  layout
                  initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                >
                  <DomainCard domain={d} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      <Footer />
    </div>
  )
}

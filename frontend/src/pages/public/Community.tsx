import { motion, useReducedMotion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { publicApi } from '@/api/endpoints'
import PublicHeader from '@/components/layout/PublicHeader'
import Footer from '@/components/layout/Footer'
import { Loading } from '@/components/ui/Loading'

const fadeUp = (delay = 0, reduced: boolean | null | undefined = false) =>
  reduced
    ? { initial: false as const, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0 } }
    : { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.6, delay, ease: 'easeOut' as const } }

export default function Community() {
  const reduced = useReducedMotion()
  const { data, isLoading } = useQuery({ queryKey: ['community'], queryFn: publicApi.community })
  const groups = (data as any[]) || []

  const totalMembers = groups.reduce((acc: number, g: any) => acc + (g.members_count || 0), 0)
  const supervisorsCount = groups.filter((g: any) => g.supervisor).length
  const recruitingCount = groups.length - supervisorsCount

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
            style={{ background: '#DBEAFE', color: '#1E40AF' }}
          >
            Communauté
          </span>
          <h1 className="tl-h1 text-[40px] md:text-[56px] text-ink-900 mb-5">
            Ensemble, on avance<br /><span style={{ color: '#2563EB' }}>plus vite</span>.
          </h1>
          <p className="text-[16px] md:text-[18px] text-ink-600 max-w-2xl mx-auto leading-[1.6]">
            Les étudiants et ingénieurs de TalentLab, groupés par domaine. Un superviseur par domaine, des pairs à ton niveau.
          </p>

          {/* KPIs compacts */}
          <motion.div
            {...fadeUp(0.3, reduced)}
            className="mt-10 grid grid-cols-3 gap-3 max-w-xl mx-auto"
          >
            {[
              { value: totalMembers || 0, label: 'Membres publics', color: '#2563EB' },
              { value: supervisorsCount, label: 'Superviseurs', color: '#10B981' },
              { value: recruitingCount, label: 'Postes à pourvoir', color: '#F59E0B' },
            ].map((k) => (
              <div key={k.label} className="tl-card text-center">
                <p className="text-[26px] font-semibold leading-none mb-1" style={{ color: k.color, letterSpacing: '-0.8px' }}>
                  {k.value}
                </p>
                <p className="text-[11px] text-ink-500 mt-1 uppercase tracking-wider">{k.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Recrutement */}
      <section className="px-6 pb-8 max-w-5xl mx-auto">
        <motion.div
          {...fadeUp(0, reduced)}
          className="rounded-card p-5 flex flex-col md:flex-row gap-4 items-start md:items-center"
          style={{ background: '#FEF3C7', border: '1px solid #FDE68A' }}
        >
          <div className="text-[32px] shrink-0">👑</div>
          <div className="flex-1">
            <p className="text-[15px] font-semibold text-ink-900 mb-1">
              {recruitingCount} postes de Superviseur à pourvoir
            </p>
            <p className="text-[13px] text-ink-600">
              Tu es ingénieur IT expérimenté ? Rejoins l'équipe et encadre la nouvelle génération.
            </p>
          </div>
          <a
            href="https://wa.me/21620647916?text=Bonjour%20Karim%2C%20je%20souhaite%20candidater%20comme%20superviseur"
            target="_blank"
            rel="noreferrer"
            className="btn-lift inline-block text-[13px] px-5 py-2.5 rounded-lg font-semibold text-white shrink-0"
            style={{ background: '#25D366' }}
          >
            💬 Candidater sur WhatsApp
          </a>
        </motion.div>
      </section>

      {/* Groupes par domaine */}
      <section className="px-6 pb-24 max-w-6xl mx-auto">
        <motion.div {...fadeUp(0, reduced)} className="mb-8">
          <h2 className="tl-h2 text-[28px] md:text-[34px] text-ink-900 mb-2">Les 16 domaines, leurs équipes</h2>
          <p className="text-[14px] text-ink-500">Chaque domaine a son superviseur et ses abonnés. Trouve ta tribu.</p>
        </motion.div>

        {isLoading ? (
          <Loading />
        ) : (
          <motion.div
            initial={reduced ? false : 'hidden'}
            whileInView={reduced ? undefined : 'show'}
            viewport={{ once: true, amount: 0.05 }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
            className="space-y-4"
          >
            {groups.map((group: any) => (
              <motion.div
                key={group.domain.id}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } } }}
                className="tl-card tl-card-hover"
              >
                <div className="flex gap-3 items-center mb-4 flex-wrap">
                  <div className="tl-emoji-42">{group.domain.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[17px] font-semibold text-ink-900">{group.domain.name}</h3>
                    <p className="text-[12px] text-ink-500 mt-0.5">
                      {group.supervisor ? (
                        <>
                          <span className="inline-flex items-center gap-1" style={{ color: '#10B981' }}>
                            👑 {group.supervisor.full_name}
                          </span>
                          <span className="mx-2 text-ink-300">·</span>
                        </>
                      ) : (
                        <>
                          <span style={{ color: '#F59E0B' }}>● Superviseur à recruter</span>
                          <span className="mx-2 text-ink-300">·</span>
                        </>
                      )}
                      <span>{group.members_count} {group.members_count > 1 ? 'membres' : 'membre'}</span>
                    </p>
                  </div>
                  {group.supervisor && (
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-md font-semibold uppercase tracking-wider"
                      style={{ background: '#D1FAE5', color: '#065F46' }}
                    >
                      ACTIF
                    </span>
                  )}
                </div>

                {group.members.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {group.members.map((m: any) => (
                      <div
                        key={m.id}
                        className="p-3 rounded-lg flex items-center gap-2.5"
                        style={{ background: '#F8F9FA', border: '1px solid #E5E7EB' }}
                      >
                        <span
                          className="inline-flex items-center justify-center rounded-full font-semibold text-[11px] shrink-0"
                          style={{
                            width: 32,
                            height: 32,
                            background: ['#DBEAFE', '#FCE7F3', '#D1FAE5', '#EDE9FE'][m.id % 4],
                            color: ['#1E40AF', '#9D174D', '#065F46', '#6D28D9'][m.id % 4],
                          }}
                          aria-hidden
                        >
                          {(m.full_name || '??').split(' ').map((s: string) => s[0]).join('').slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12px] font-medium text-ink-900 truncate">{m.full_name}</p>
                          <p className="text-[10px] text-ink-500 truncate">{m.school || m.city || '—'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[12px] text-ink-400 italic">Aucun membre public pour le moment — sois le premier.</p>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      <Footer />
    </div>
  )
}

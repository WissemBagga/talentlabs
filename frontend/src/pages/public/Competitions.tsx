import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import PublicHeader from '@/components/layout/PublicHeader'
import Footer from '@/components/layout/Footer'

const fadeUp = (delay = 0, reduced: boolean | null | undefined = false) =>
  reduced
    ? { initial: false as const, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0 } }
    : { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.6, delay, ease: 'easeOut' as const } }

export default function Competitions() {
  const reduced = useReducedMotion()

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pt-20 pb-20 text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(254, 243, 199, 0.6) 0%, rgba(254, 243, 199, 0) 60%)',
          }}
        />
        <div className="relative max-w-4xl mx-auto">
          <span
            className="inline-block text-[12px] font-medium px-4 py-1.5 rounded-full mb-5"
            style={{ background: '#FEF3C7', color: '#92400E' }}
          >
            🏆 Compétition mensuelle
          </span>
          <h1 className="tl-h1 text-[40px] md:text-[56px] text-ink-900 mb-5">
            Une compétition,<br /><span style={{ color: '#D97706' }}>chaque mois</span>.
          </h1>
          <p className="text-[16px] md:text-[18px] text-ink-600 max-w-2xl mx-auto leading-[1.6]">
            Chaque début de mois, on lance un défi technique. Tous les abonnés TalentLab peuvent participer. Le top 3 remporte des prix en cash.
          </p>
        </div>
      </section>

      {/* Podium des prix */}
      <section className="px-6 pb-20 max-w-5xl mx-auto">
        <motion.div {...fadeUp(0, reduced)} className="text-center mb-12">
          <h2 className="tl-h2 text-[28px] md:text-[36px] text-ink-900 mb-2">🏅 Les prix</h2>
          <p className="text-[14px] text-ink-500">Total : <strong className="text-ink-900">600 TND</strong> distribués chaque mois.</p>
        </motion.div>

        {/* Podium layout — desktop: 2-1-3, mobile: 1-2-3 */}
        <motion.div
          initial={reduced ? false : 'hidden'}
          whileInView={reduced ? undefined : 'show'}
          viewport={{ once: true, amount: 0.15 }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.15 } } }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
        >
          {/* 2e place — ordre mobile = 2, desktop = 1 */}
          <motion.div
            variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } } }}
            className="tl-card tl-card-hover text-center md:order-1 order-2"
            style={{ border: '1px solid #E5E7EB', background: 'linear-gradient(180deg, #F8F9FA 0%, #FFFFFF 100%)' }}
          >
            <div className="text-[48px] mb-3">🥈</div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-2">2ᵉ place</p>
            <p className="text-[40px] font-bold text-ink-900 mb-1" style={{ letterSpacing: '-1.5px' }}>
              200 <span className="text-[16px] font-medium text-ink-500">TND</span>
            </p>
            <p className="text-[12px] text-ink-500">Cash + badge TalentLab</p>
          </motion.div>

          {/* 1re place — ordre mobile = 1, desktop = 2 (au centre, plus haut) */}
          <motion.div
            variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } } }}
            className="relative tl-card tl-card-hover text-center md:order-2 order-1"
            style={{
              border: '2px solid #F59E0B',
              background: 'linear-gradient(180deg, #FFFBEB 0%, #FFFFFF 100%)',
              transform: reduced ? 'none' : 'translateY(-16px)',
              boxShadow: '0 12px 40px rgba(245, 158, 11, 0.2)',
            }}
          >
            <span
              className="absolute text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-md"
              style={{ background: '#F59E0B', color: '#FFFFFF', top: -12, left: '50%', transform: 'translateX(-50%)' }}
            >
              🏆 Champion du mois
            </span>
            <div className="text-[64px] mb-3 mt-2">🥇</div>
            <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#D97706' }}>1ʳᵉ place</p>
            <p className="text-[48px] font-bold text-ink-900 mb-1" style={{ letterSpacing: '-1.8px' }}>
              300 <span className="text-[18px] font-medium text-ink-500">TND</span>
            </p>
            <p className="text-[13px] font-medium" style={{ color: '#92400E' }}>Cash + certif + post LinkedIn</p>
          </motion.div>

          {/* 3e place — ordre mobile = 3, desktop = 3 */}
          <motion.div
            variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } } }}
            className="tl-card tl-card-hover text-center md:order-3 order-3"
            style={{ border: '1px solid #E5E7EB', background: 'linear-gradient(180deg, #FEF3C7 0%, #FFFFFF 100%)' }}
          >
            <div className="text-[48px] mb-3">🥉</div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-2">3ᵉ place</p>
            <p className="text-[40px] font-bold text-ink-900 mb-1" style={{ letterSpacing: '-1.5px' }}>
              100 <span className="text-[16px] font-medium text-ink-500">TND</span>
            </p>
            <p className="text-[12px] text-ink-500">Cash + badge TalentLab</p>
          </motion.div>
        </motion.div>
      </section>

      {/* Comment participer */}
      <section className="px-6 py-24 bg-white border-t border-b border-border">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp(0, reduced)} className="text-center mb-12">
            <h2 className="tl-h2 text-[28px] md:text-[36px] text-ink-900 mb-2">Comment participer</h2>
            <p className="text-[14px] text-ink-500">Réservé aux abonnés Pro · 4 étapes simples.</p>
          </motion.div>

          <motion.div
            initial={reduced ? false : 'hidden'}
            whileInView={reduced ? undefined : 'show'}
            viewport={{ once: true, amount: 0.1 }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {[
              { n: 1, title: 'Sois abonné Pro', desc: 'Accessible à tous les abonnés TalentLab à 30 TND/mois.' },
              { n: 2, title: "Découvre le défi", desc: "Le 1ᵉʳ du mois à 9h : nouveau défi publié dans ton dashboard." },
              { n: 3, title: 'Livre ta solution', desc: "Tu as jusqu'au 25 du mois pour pousser ton repo GitHub + démo." },
              { n: 4, title: 'Vote + jury', desc: 'Vote de la communauté (40%) + jury de superviseurs (60%).' },
            ].map((s) => (
              <motion.div
                key={s.n}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
                className="tl-card tl-card-hover"
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-[14px] font-semibold mb-3"
                  style={{ background: '#FEF3C7', color: '#92400E' }}
                >
                  {s.n}
                </div>
                <h3 className="text-[15px] font-semibold text-ink-900 mb-2">{s.title}</h3>
                <p className="text-[12px] text-ink-500 leading-[1.6]">{s.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Défi du mois en cours (placeholder) */}
      <section className="px-6 py-24 max-w-5xl mx-auto">
        <motion.div {...fadeUp(0, reduced)} className="mb-8">
          <span
            className="inline-block text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-md mb-3"
            style={{ background: '#D1FAE5', color: '#065F46' }}
          >
            ● En cours
          </span>
          <h2 className="tl-h2 text-[28px] md:text-[34px] text-ink-900 mb-2">Défi du mois</h2>
          <p className="text-[14px] text-ink-500">Avril 2026 · Tous domaines · Deadline 25 avril minuit.</p>
        </motion.div>

        <motion.div
          {...fadeUp(0.1, reduced)}
          className="tl-card tl-card-hover"
          style={{ borderLeft: '4px solid #F59E0B' }}
        >
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="text-[56px] shrink-0">🔐</div>
            <div className="flex-1">
              <h3 className="text-[20px] font-semibold text-ink-900 mb-2">
                Construis un générateur de mots de passe sécurisé
              </h3>
              <p className="text-[14px] text-ink-600 leading-[1.7] mb-4">
                Crée une app web qui génère des passwords forts, les stocke de manière chiffrée (AES-256), et évalue leur robustesse en temps réel. Stack libre, originalité récompensée. Repo GitHub public + README + démo déployée.
              </p>
              <div className="flex flex-wrap gap-2 mb-5">
                {['🔐 Cybersécurité', '💻 Stack libre', '📅 Deadline 25 avril', '⏱️ 3 semaines'].map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] px-2.5 py-1 rounded-md font-medium"
                    style={{ background: '#F3F4F6', color: '#374151' }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <Link
                to="/register"
                className="tl-btn-primary btn-lift inline-block text-[14px] px-5 py-2.5"
              >
                Participer →
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Anciens gagnants (placeholder) */}
      <section className="px-6 pb-24 max-w-5xl mx-auto">
        <motion.div {...fadeUp(0, reduced)} className="mb-8">
          <h2 className="tl-h2 text-[26px] md:text-[32px] text-ink-900 mb-2">🏆 Hall of fame</h2>
          <p className="text-[14px] text-ink-500">Les champions des mois précédents.</p>
        </motion.div>

        <motion.div
          initial={reduced ? false : 'hidden'}
          whileInView={reduced ? undefined : 'show'}
          viewport={{ once: true, amount: 0.15 }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {[
            { month: 'Mars 2026', winner: 'À venir', project: 'Premier défi en cours', avatar: '🎯', bg: '#F3F4F6' },
            { month: 'Février 2026', winner: 'À venir', project: 'Premier défi en cours', avatar: '🎯', bg: '#F3F4F6' },
            { month: 'Janvier 2026', winner: 'À venir', project: 'Premier défi en cours', avatar: '🎯', bg: '#F3F4F6' },
          ].map((w, i) => (
            <motion.div
              key={i}
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
              className="tl-card tl-card-hover"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-3">{w.month}</p>
              <div className="flex items-center gap-3 mb-3">
                <span
                  className="inline-flex items-center justify-center rounded-full text-[22px]"
                  style={{ background: w.bg, width: 44, height: 44 }}
                >
                  {w.avatar}
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-ink-900">{w.winner}</p>
                  <p className="text-[11px] text-ink-500">Champion du mois</p>
                </div>
              </div>
              <p className="text-[12px] text-ink-600 italic">« {w.project} »</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA Final ambré */}
      <section
        className="px-6 py-24 relative overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255, 255, 255, 0.12) 0%, transparent 60%), linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
        }}
      >
        <svg aria-hidden className="pointer-events-none absolute inset-0 w-full h-full" style={{ opacity: 0.08 }}>
          <defs>
            <pattern id="compDots" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#FFFFFF" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#compDots)" />
        </svg>
        <motion.div {...fadeUp(0, reduced)} className="max-w-3xl mx-auto text-center relative">
          <h2 className="tl-h2 text-[30px] md:text-[40px] text-white mb-4">
            Prêt à gagner 300 TND ce mois-ci ?
          </h2>
          <p className="text-[15px] mb-7" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
            Deviens abonné Pro, livre ton projet avant le 25 du mois, remporte le prix.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link
              to="/register"
              className="btn-lift inline-block text-[15px] px-6 py-3 rounded-lg font-semibold"
              style={{ background: '#FFFFFF', color: '#92400E', boxShadow: '0 4px 14px rgba(0, 0, 0, 0.15)' }}
            >
              Devenir Pro — 30 TND/mois →
            </Link>
            <a
              href="https://wa.me/21620647916?text=Bonjour%20Karim%2C%20j%27aimerais%20des%20infos%20sur%20la%20comp%C3%A9tition%20mensuelle"
              target="_blank"
              rel="noreferrer"
              className="btn-lift inline-block text-[15px] px-6 py-3 rounded-lg font-medium border"
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                color: '#FFFFFF',
                borderColor: 'rgba(255, 255, 255, 0.3)',
                backdropFilter: 'blur(8px)',
              }}
            >
              J'ai des questions
            </a>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  )
}

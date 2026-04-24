import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useInView, animate, useReducedMotion } from 'framer-motion'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { domainsApi, publicApi } from '@/api/endpoints'
import PublicHeader from '@/components/layout/PublicHeader'
import Footer from '@/components/layout/Footer'
import { Loading } from '@/components/ui/Loading'
import type { Domain, Review } from '@/types'

// ───────── helpers ─────────

const viewportCfg = { once: true, amount: 0.2 }

function CountUp({
  to,
  prefix = '',
  suffix = '',
  duration = 1.2,
}: { to: number; prefix?: string; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduced = useReducedMotion()
  const [val, setVal] = useState(reduced ? to : 0)
  useEffect(() => {
    if (!inView || reduced) return
    const controls = animate(0, to, {
      duration,
      ease: 'easeOut',
      onUpdate: (v) => setVal(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, to, duration, reduced])
  return (
    <span ref={ref}>
      {prefix}
      {val}
      {suffix}
    </span>
  )
}

function CheckBadge() {
  return (
    <span
      className="inline-flex items-center justify-center rounded-full mr-1.5 align-middle"
      style={{ background: '#D1FAE5', width: 16, height: 16 }}
      aria-hidden
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#065F46" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
  )
}

function WhatsAppIcon({ size = 18, color = '#FFFFFF' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden className="flex-shrink-0">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
    </svg>
  )
}

function HeroBackdrop() {
  return (
    <>
      {/* Radial gradient souffle bleu diffus (Stripe-style) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(219, 234, 254, 0.55) 0%, rgba(219, 234, 254, 0) 60%), radial-gradient(ellipse 60% 80% at 80% 20%, rgba(237, 233, 254, 0.35) 0%, rgba(237, 233, 254, 0) 55%)',
        }}
      />
      {/* Grille de points très légère par dessus */}
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 w-full h-full"
        style={{ opacity: 0.35 }}
      >
        <defs>
          <pattern id="dots" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#CBD5E1" />
          </pattern>
          <linearGradient id="fadeMask" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="gridMask">
            <rect width="100%" height="100%" fill="url(#fadeMask)" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" mask="url(#gridMask)" />
      </svg>
    </>
  )
}

// ───────── main ─────────

export default function Landing() {
  const reduced = useReducedMotion()

  const { data: domains, isLoading } = useQuery({
    queryKey: ['domains'],
    queryFn: domainsApi.list,
  })
  const { data: reviews } = useQuery({
    queryKey: ['public-reviews'],
    queryFn: publicApi.reviews,
  })

  // Hero title split
  const titleParts: { text: string; blue?: boolean }[] = [
    { text: "Deviens" }, { text: "l'" },
    { text: 'ingénieur', blue: true }, { text: 'IT', blue: true },
    { text: 'que' }, { text: 'les' }, { text: 'entreprises' }, { text: "s'arrachent" },
  ]

  // Domain filter tabs
  const [domainFilter, setDomainFilter] = useState<'all' | 'active' | 'recruiting'>('all')
  const allDomains = domains || []
  const activeCount = allDomains.filter((d) => d.status === 'active').length
  const recruitingCount = allDomains.length - activeCount
  const filteredDomains =
    domainFilter === 'all'
      ? allDomains
      : allDomains.filter((d) => (domainFilter === 'active' ? d.status === 'active' : d.status !== 'active'))

  // Pricing toggle
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly')
  const proPrice = billing === 'monthly' ? 30 : 24
  const proSub = billing === 'monthly' ? '/ mois' : '/ mois · 290 TND facturé à l\'année'

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden px-6 pt-24 pb-24 text-center">
        <HeroBackdrop />
        <div className="relative max-w-5xl mx-auto">
          {/* H1 word-by-word reveal */}
          <h1 className="text-[40px] md:text-[62px] font-semibold text-ink-900 mb-6 leading-[1.05]" style={{ letterSpacing: '-2px' }}>
            {titleParts.map((w, i) => (
              <motion.span
                key={i}
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={reduced ? { duration: 0 } : { duration: 0.5, delay: 0.1 + i * 0.05, ease: 'easeOut' }}
                className="inline-block"
                style={w.blue ? { color: '#2563EB' } : undefined}
              >
                {w.text}
                {i < titleParts.length - 1 && w.text !== "l'" ? ' ' : ''}
              </motion.span>
            ))}
          </h1>

          <motion.p
            {...fadeUp(0.5, reduced)}
            className="text-[17px] md:text-[19px] text-ink-600 max-w-2xl mx-auto mb-9 leading-[1.6]"
          >
            <span
              className="inline-block font-semibold px-2 py-0.5 rounded-md"
              style={{ background: '#EFF6FF', color: '#2563EB' }}
            >
              +500 projets
            </span>{' '}
            · 16 domaines IT · Projets d'innovation et de qualité, encadrés par des ingénieurs actifs sur le terrain tunisien
          </motion.p>

          <motion.div {...fadeUp(0.6, reduced)} className="flex gap-3 justify-center flex-wrap">
            <Link to="/register" className="tl-btn-primary btn-lift text-[15px] px-6 py-3">
              Rejoindre TalentLab →
            </Link>
            <Link to="/a-propos" className="tl-btn-outline btn-lift text-[15px] px-6 py-3">
              En savoir plus
            </Link>
          </motion.div>

          {/* KPIs with count-up */}
          <motion.div
            initial={reduced ? false : 'hidden'}
            whileInView={reduced ? undefined : 'show'}
            viewport={viewportCfg}
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.1 } },
            }}
            className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto"
          >
            {[
              { to: 16, label: 'Domaines IT' },
              { to: 500, suffix: '+', label: 'Projets concrets' },
              { to: 4, label: 'Domaines actifs' },
              { to: 100, prefix: '+', label: 'Membres' },
            ].map((k, i) => (
              <motion.div
                key={i}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                className="tl-card text-center"
              >
                <p className="text-[28px] md:text-[32px] font-semibold leading-none mb-1" style={{ color: '#2563EB', letterSpacing: '-0.8px' }}>
                  <CountUp to={k.to} prefix={k.prefix} suffix={k.suffix} />
                </p>
                <p className="text-[12px] text-ink-500 mt-2">{k.label}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Scroll indicator — style minimaliste type Linear */}
          <div className="mt-16 flex flex-col items-center gap-2" aria-hidden>
            <div
              className="w-[24px] h-[38px] rounded-full flex justify-center pt-2"
              style={{ border: '1.5px solid #CBD5E1' }}
            >
              <motion.div
                className="w-[3px] h-[7px] rounded-full"
                style={{ background: '#94A3B8' }}
                animate={reduced ? undefined : { y: [0, 12, 0], opacity: [0.4, 1, 0.4] }}
                transition={reduced ? undefined : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
            <span className="text-[10px] uppercase tracking-[2px] text-ink-400 font-medium">Scroll</span>
          </div>
        </div>
      </section>

      {/* ═══ NOTRE ÉTAT D'ESPRIT ═══ */}
      <motion.section
        {...fadeUp(0, reduced)}
        className="px-6"
        style={{
          background: '#F3F4F6',
          borderTop: '1px solid #E5E7EB',
          borderBottom: '1px solid #E5E7EB',
          paddingTop: 64,
          paddingBottom: 64,
        }}
      >
        <div className="max-w-[800px] mx-auto text-center">
          <span
            className="inline-block text-[12px] px-3 py-1 rounded-md font-semibold mb-4"
            style={{ background: '#E5E7EB', color: '#374151' }}
          >
            ⚡ Notre état d'esprit
          </span>
          <h2 className="text-[30px] md:text-[38px] font-semibold text-ink-900 mb-5 leading-[1.15]" style={{ letterSpacing: '-1.2px' }}>
            On ouvre les portes pour des compétences solides
          </h2>
          <p className="text-[15px] text-ink-600 leading-[1.7] mb-3">
            <strong className="text-ink-900">TalentLab est un état d'esprit</strong> qui aide les étudiants tunisiens à construire le profil que les sociétés veulent.
          </p>
          <p className="text-[15px] text-ink-600 leading-[1.7]">
            Que tu sois étudiant ou jeune diplômé, on est là pour t'aider à trouver soit une <strong className="text-ink-900">aide financière</strong>, soit un <strong className="text-ink-900">vrai travail</strong> qui correspond à ton niveau.
          </p>
        </div>
      </motion.section>

      {/* ═══ CE QUE TU OBTIENS ═══ */}
      <section className="px-6 py-24 bg-white border-t border-border">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUp(0, reduced)} className="text-center mb-14">
            <h2 className="text-[30px] md:text-[38px] font-semibold text-ink-900 mb-3" style={{ letterSpacing: '-1.2px' }}>Ce que tu obtiens pour un entretien</h2>
            <p className="text-[14px] text-ink-500">Les 5 livrables concrets qui font la différence face à un recruteur</p>
          </motion.div>

          <motion.div
            initial={reduced ? false : 'hidden'}
            whileInView={reduced ? undefined : 'show'}
            viewport={viewportCfg}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
          >
            {[
              { icon: '📦', title: 'Portfolio GitHub', desc: "3 à 5 projets réels dans ton domaine, commités régulièrement, README soignés, démos déployées. Un repo qu'un recruteur peut lire en 2 minutes et comprendre ton niveau." },
              { icon: '📄', title: 'CV pro format ATS', desc: 'CV lisible par les robots de recrutement (ATS) et par les humains. Structure claire, mots-clés ciblés par domaine, relu et noté sur 100 par ton superviseur.' },
              { icon: '💼', title: 'LinkedIn solide', desc: 'LinkedIn optimisé : photo pro, titre percutant, expériences structurées, projets épinglés, recommandations de ton superviseur. Visible par les recruteurs tunisiens.' },
              { icon: '🤝', title: 'Réseau de mentors', desc: "Ingénieurs actifs sur le terrain qui te suivent sur la durée. Pas un forum anonyme : des humains qui connaissent ton parcours et répondent à tes questions." },
              { icon: '💬', title: 'Communication technique', desc: "Tu améliores ta communication technique au contact d'ingénieurs. Pitch de projet, review de code, défense de tes choix, discussion d'archi — tu apprends à parler leur langue." },
            ].map((p) => (
              <motion.div
                key={p.title}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
                whileHover={reduced ? undefined : { y: -4, borderColor: '#2563EB', boxShadow: '0 8px 24px rgba(37, 99, 235, 0.08)' }}
                className="tl-card deliverable-card group cursor-default"
              >
                <motion.div
                  whileHover={reduced ? undefined : { scale: 1.1 }}
                  transition={{ duration: 0.2 }}
                  className="icon-circle w-16 h-16 rounded-full flex items-center justify-center mb-4 text-[32px]"
                  style={{ background: '#EFF6FF' }}
                >
                  {p.icon}
                </motion.div>
                <h3 className="text-[16px] font-semibold text-ink-900 mb-1 flex items-center">
                  <CheckBadge />
                  {p.title}
                </h3>
                <motion.div
                  initial={reduced ? false : { scaleX: 0 }}
                  whileInView={reduced ? undefined : { scaleX: 1 }}
                  viewport={viewportCfg}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  style={{ width: 40, height: 1, background: '#2563EB', transformOrigin: 'left', marginBottom: 10 }}
                />
                <p className="text-[13px] text-ink-500 leading-[1.6]">{p.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══ 16 DOMAINES ═══ */}
      <section className="px-6 py-24 max-w-7xl mx-auto">
        <motion.div {...fadeUp(0, reduced)} className="mb-6">
          <h2 className="text-[30px] md:text-[38px] font-semibold text-ink-900 mb-3" style={{ letterSpacing: '-1.2px' }}>Les 16 domaines IT</h2>
          <p className="text-[14px] text-ink-500">Choisis UN domaine qui te passionne. On t'accompagne pour y devenir excellent.</p>
        </motion.div>

        {/* Tab switcher */}
        <motion.div {...fadeUp(0.1, reduced)} className="flex flex-wrap gap-2 mb-3" role="tablist">
          {[
            { id: 'all', label: `Tous (${allDomains.length})` },
            { id: 'active', label: `Actifs (${activeCount})` },
            { id: 'recruiting', label: `Recrutement (${recruitingCount})` },
          ].map((t) => {
            const active = domainFilter === t.id
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                onClick={() => setDomainFilter(t.id as any)}
                className={`text-[13px] px-4 py-2 rounded-lg border transition-colors duration-150 ${
                  active
                    ? 'bg-ink-900 text-white border-ink-900'
                    : 'bg-white text-ink-600 border-border hover:bg-gray-50'
                }`}
              >
                {t.label}
              </button>
            )
          })}
        </motion.div>
        <p className="text-[12px] text-ink-400 mb-6">{filteredDomains.length} domaines affichés</p>

        {isLoading ? (
          <Loading />
        ) : (
          <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredDomains.map((d) => (
                <LandingDomainCard key={d.id} domain={d} reduced={!!reduced} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* ═══ COMMENT ÇA MARCHE ═══ */}
      <section className="px-6 py-24 bg-white border-t border-border">
        <div className="max-w-[720px] mx-auto">
          <motion.div {...fadeUp(0, reduced)} className="text-center mb-10">
            <h2 className="text-[30px] md:text-[38px] font-semibold text-ink-900 mb-3" style={{ letterSpacing: '-1.2px' }}>Comment ça marche</h2>
            <p className="text-[14px] text-ink-500">De l'inscription au premier projet livré en 2 étapes</p>
          </motion.div>
          <motion.div
            initial={reduced ? false : 'hidden'}
            whileInView={reduced ? undefined : 'show'}
            viewport={viewportCfg}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {[
              { step: '1', title: 'Choisis ton domaine', desc: "Parmi 16 domaines IT, sélectionne celui qui te passionne. Tu vois immédiatement les projets concrets à livrer." },
              { step: '2', title: 'Livre tes projets', desc: "Construis ton portfolio GitHub, publie tes démos, fais relire par ton superviseur. Tu sors avec du concret à montrer en entretien." },
            ].map((s) => (
              <motion.div
                key={s.step}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
                whileHover={reduced ? undefined : { y: -4, borderColor: '#2563EB', boxShadow: '0 8px 24px rgba(37, 99, 235, 0.08)' }}
                className="tl-card deliverable-card"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[14px] font-semibold mb-3"
                  style={{ background: '#DBEAFE', color: '#1E40AF' }}
                >
                  {s.step}
                </div>
                <h3 className="text-[16px] font-semibold text-ink-900 mb-2">{s.title}</h3>
                <p className="text-[13px] text-ink-500 leading-[1.6]">{s.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══ TARIFS ═══ */}
      <section className="px-6 py-24 max-w-5xl mx-auto">
        <motion.div {...fadeUp(0, reduced)} className="text-center mb-8">
          <h2 className="text-[30px] md:text-[38px] font-semibold text-ink-900 mb-3" style={{ letterSpacing: '-1.2px' }}>Tarifs</h2>
          <p className="text-[14px] text-ink-500">Commence gratuitement. Passe Pro quand tu es prêt.</p>
        </motion.div>

        {/* Billing toggle */}
        <motion.div {...fadeUp(0.1, reduced)} className="flex justify-center mb-8">
          <div
            role="tablist"
            className="inline-flex p-1 rounded-lg border"
            style={{ background: '#F3F4F6', borderColor: '#E5E7EB' }}
          >
            {(['monthly', 'yearly'] as const).map((m) => {
              const active = billing === m
              return (
                <button
                  key={m}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setBilling(m)}
                  className={`text-[13px] px-4 py-1.5 rounded-md transition-all ${
                    active ? 'bg-white text-ink-900 shadow-sm font-medium' : 'text-ink-500 hover:text-ink-900'
                  }`}
                >
                  {m === 'monthly' ? 'Mensuel' : (
                    <>
                      Annuel{' '}
                      <span className="text-[11px] font-semibold" style={{ color: '#10B981' }}>−20%</span>
                    </>
                  )}
                </button>
              )
            })}
          </div>
        </motion.div>

        <motion.div
          initial={reduced ? false : 'hidden'}
          whileInView={reduced ? undefined : 'show'}
          viewport={viewportCfg}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto items-start"
        >
          {/* Découverte */}
          <motion.div
            variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
            whileHover={reduced ? undefined : { y: -4, borderColor: '#2563EB', boxShadow: '0 8px 24px rgba(37, 99, 235, 0.08)' }}
            className="tl-card deliverable-card"
          >
            <h3 className="text-[18px] font-semibold text-ink-900 mb-1">Découverte</h3>
            <p className="text-[28px] md:text-[32px] font-bold text-ink-900 mb-4" style={{ letterSpacing: '-0.8px' }}>
              0 TND <span className="text-[13px] font-normal text-ink-500">/ mois</span>
            </p>
            <ul className="text-[13px] text-ink-600 space-y-2 mb-5">
              <li>✓ 16 domaines visibles</li>
              <li>✓ Vue des projets</li>
              <li>✓ Accès communauté</li>
            </ul>
            <Link to="/register" className="tl-btn-outline btn-lift inline-block w-full text-center">Commencer gratuitement</Link>
          </motion.div>

          {/* Pro — elevated */}
          <motion.div
            variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
            whileHover={reduced ? undefined : { y: -12, boxShadow: '0 16px 48px rgba(37, 99, 235, 0.18)' }}
            className="tl-card relative"
            style={{
              borderColor: '#2563EB',
              borderWidth: 2,
              transform: reduced ? 'none' : 'translateY(-8px)',
              boxShadow: '0 12px 40px rgba(37, 99, 235, 0.12)',
            }}
          >
            <span
              className="absolute text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-md"
              style={{ background: '#2563EB', color: '#FFFFFF', top: -12, left: '50%', transform: 'translateX(-50%)' }}
            >
              Le plus populaire
            </span>
            <h3 className="text-[18px] font-semibold text-ink-900 mb-1 mt-2">Pro</h3>
            <div className="mb-4 flex items-baseline gap-2">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={billing}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="text-[28px] md:text-[32px] font-bold text-ink-900"
                  style={{ letterSpacing: '-0.8px' }}
                >
                  {proPrice} TND <span className="text-[13px] font-normal text-ink-500">{proSub}</span>
                </motion.p>
              </AnimatePresence>
            </div>
            {billing === 'yearly' && (
              <p className="text-[12px] font-medium mb-4" style={{ color: '#059669' }}>💡 Tu économises 72 TND par an</p>
            )}
            <ul className="text-[13px] text-ink-600 space-y-2 mb-5">
              <li>✓ Tout Découverte</li>
              <li>✓ Suivi par un superviseur ingénieur</li>
              <li>✓ Feedback CV noté /100</li>
              <li>✓ Offres partenaires TN/FR/LU/CA</li>
            </ul>
            <Link to="/register" className="tl-btn-accent btn-lift inline-block w-full text-center">Passer Pro →</Link>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══ AIDE FINANCIÈRE ═══ */}
      <section className="px-6 py-24" style={{ background: '#ECFDF5' }}>
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp(0, reduced)}>
            <span
              className="inline-block text-[12px] font-medium px-4 py-1.5 rounded-full mb-4"
              style={{ background: '#D1FAE5', color: '#065F46' }}
            >
              💚 Aide financière
            </span>
            <h2 className="text-[30px] md:text-[38px] font-semibold text-ink-900 mb-4 leading-[1.15]" style={{ letterSpacing: '-1.2px' }}>
              Personne n'est laissé derrière
            </h2>
            <p className="text-[15px] text-ink-600 leading-[1.7] max-w-3xl mb-9">
              Si 30 TND/mois c'est trop lourd pour ta situation, on trouve une solution. WhatsApp Karim directement, pas de paperasse, pas de justificatif compliqué.
            </p>
          </motion.div>

          <motion.div
            initial={reduced ? false : 'hidden'}
            whileInView={reduced ? undefined : 'show'}
            viewport={viewportCfg}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.15 } } }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
          >
            {[
              { price: '-50%', amount: '15 TND /mois', cond: 'Bourse universitaire', cond2: 'Budget serré' },
              { price: '-75%', amount: '7,50 TND /mois', cond: 'Situation familiale', cond2: 'difficile' },
              { price: 'GRATUIT', amount: '0 TND', cond: 'Cas humanitaires', cond2: 'Urgence absolue' },
            ].map((a) => (
              <motion.div
                key={a.price}
                variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } } }}
                className="rounded-card p-6 text-center bg-white"
                style={{ border: '1px solid #D1FAE5' }}
              >
                <p className="text-[32px] font-semibold leading-none mb-2" style={{ color: '#059669', letterSpacing: '-0.8px' }}>
                  {a.price}
                </p>
                <p className="text-[14px] font-medium text-ink-900 mb-2">{a.amount}</p>
                <p className="text-[12px] text-ink-500 leading-[1.5]">
                  {a.cond}<br />{a.cond2}
                </p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            {...fadeUp(0, reduced)}
            className="rounded-card p-6 bg-white"
            style={{ border: '1px solid #D1FAE5' }}
          >
            <p className="text-[14px] font-semibold text-ink-900 mb-1">
              Pour les membres actifs, on fait aussi :
            </p>
            <p className="text-[12px] text-ink-500 mb-4">
              Au-delà de la réduction de prix, voici ce qu'on offre concrètement.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[13px] text-ink-700">
              {[
                { emoji: '🌐', bg: '#DBEAFE', title: 'Forfait Internet offert', desc: '(Topnet, Orange, Tunisie Telecom, Ooredoo) si tu en as besoin' },
                { emoji: '🚌', bg: '#FEF3C7', title: 'Transport Tunis remboursé', desc: 'pour les meetups mensuels' },
                { emoji: '💻', bg: '#EDE9FE', title: "Prêt d'un laptop", desc: "si tu n'en as pas (6 en rotation)" },
                { emoji: '🎓', bg: '#D1FAE5', title: 'Certifs payées', desc: '(AWS, Cisco CCNA, CompTIA...)' },
              ].map((s, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="inline-flex items-center justify-center rounded-full flex-shrink-0" style={{ background: s.bg, width: 32, height: 32, fontSize: 16 }}>
                    {s.emoji}
                  </span>
                  <span>
                    <strong className="text-ink-900">{s.title}</strong> {s.desc}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="text-center mt-8">
            <motion.a
              href="https://wa.me/21620647916?text=Bonjour%20Karim%2C%20je%20souhaite%20faire%20une%20demande%20d%27aide%20financi%C3%A8re"
              target="_blank"
              rel="noreferrer"
              animate={reduced ? undefined : { scale: [1, 1.03, 1] }}
              transition={reduced ? undefined : { duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={reduced ? undefined : { scale: 1.05 }}
              whileTap={reduced ? undefined : { scale: 0.98 }}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg text-[14px] font-medium text-white"
              style={{ background: '#25D366' }}
            >
              <WhatsAppIcon size={18} />
              WhatsApp Karim directement — +216 20 647 916
            </motion.a>
            <p className="text-[11px] text-ink-500 mt-3">Réponse sous 24h · Confidentialité garantie</p>
          </div>
        </div>
      </section>

      {/* ═══ TÉMOIGNAGES + FORMULAIRE ═══ */}
      <section className="px-6 py-24 bg-white border-t border-border">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUp(0, reduced)} className="text-center mb-10">
            <h2 className="text-[30px] md:text-[38px] font-semibold text-ink-900 mb-3" style={{ letterSpacing: '-1.2px' }}>Ils parlent de TalentLab</h2>
            <p className="text-[14px] text-ink-500">Avis d'abonnés · Modérés par l'équipe avant publication</p>
          </motion.div>

          <TestimonialsCarousel reviews={reviews || []} reduced={!!reduced} />

          <ReviewForm />
        </div>
      </section>

      {/* ═══ CTA FINAL — fond bleu marque ═══ */}
      <section
        className="px-6 py-24 relative overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255, 255, 255, 0.08) 0%, transparent 60%), linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
        }}
      >
        {/* Points blancs très subtils pour texture */}
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 w-full h-full"
          style={{ opacity: 0.07 }}
        >
          <defs>
            <pattern id="ctaDots" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#FFFFFF" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ctaDots)" />
        </svg>
        <motion.div {...fadeUp(0, reduced)} className="max-w-3xl mx-auto text-center relative">
          <h2 className="text-[32px] md:text-[42px] font-semibold text-white mb-4" style={{ letterSpacing: '-1.4px' }}>
            Prêt à devenir un vrai ingénieur IT ?
          </h2>
          <p className="text-[15px] mb-7" style={{ color: 'rgba(255, 255, 255, 0.85)' }}>Rejoins TalentLab. C'est gratuit.</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link
              to="/register"
              className="btn-lift inline-block text-[15px] px-6 py-3 rounded-lg font-semibold"
              style={{
                background: '#FFFFFF',
                color: '#1E40AF',
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.15)',
              }}
            >
              Créer mon compte gratuit →
            </Link>
            <a
              href="https://wa.me/21620647916"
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
          <p className="text-[12px] mt-6" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Aucune carte bancaire demandée · 2 min pour s'inscrire</p>
        </motion.div>
      </section>

      <Footer />

      {/* Styles spécifiques Landing (hover icon circle) */}
      <style>{`
        .deliverable-card { transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.25s ease; }
        .deliverable-card:hover {
          transform: translateY(-4px);
          border-color: #2563EB;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 4px 8px rgba(0, 0, 0, 0.04), 0 12px 24px rgba(37, 99, 235, 0.08);
        }
        .deliverable-card:hover .icon-circle { background: #DBEAFE !important; }
      `}</style>
    </div>
  )
}

// Fade up in-view helper
function fadeUp(delay = 0, reduced: boolean | null | undefined = false) {
  if (reduced) {
    return {
      initial: false as const,
      whileInView: { opacity: 1, y: 0 },
      viewport: viewportCfg,
      transition: { duration: 0 },
    }
  }
  return {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: viewportCfg,
    transition: { duration: 0.6, delay, ease: 'easeOut' as const },
  }
}

// ───────── domain card ─────────

function LandingDomainCard({ domain, reduced }: { domain: Domain; reduced: boolean }) {
  const isActive = domain.status === 'active'
  return (
    <motion.div
      layout
      initial={reduced ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? undefined : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      whileHover={reduced ? undefined : { y: -4, boxShadow: '0 8px 24px rgba(37, 99, 235, 0.08)' }}
      className={`group tl-card tl-card-square relative deliverable-card ${isActive ? 'domain-active' : ''}`}
      style={isActive ? { borderColor: '#10B981', borderWidth: 1.5 } : { opacity: 0.78 }}
    >
      {isActive ? (
        <motion.span
          whileHover={reduced ? undefined : { scale: 1.05 }}
          transition={{ duration: 0.15 }}
          className="absolute text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md group-hover:text-white"
          style={{ background: '#D1FAE5', color: '#065F46', top: 10, right: 10, transition: 'background-color 0.2s, color 0.2s' }}
        >
          <span className="domain-badge-text">ACTIF</span>
        </motion.span>
      ) : null}
      <Link
        to={`/domaines/${domain.slug}`}
        className="block no-underline text-inherit h-full flex flex-col justify-between"
      >
        <div>
          <div className="tl-emoji-42 mb-[18px]">{domain.icon}</div>
          <h4 className="text-[16px] font-semibold text-ink-900 mb-[8px]">{domain.name}</h4>
          <p className="text-[13px] text-ink-500 leading-[1.5]">{domain.stack}</p>
        </div>
        {isActive ? (
          <p className="text-[14px] font-medium mt-auto group-hover:underline" style={{ color: '#2563EB' }}>
            Voir les projets →
          </p>
        ) : (
          <p className="text-[11px] mt-auto font-medium" style={{ color: '#F59E0B' }}>
            ● Recrutement
          </p>
        )}
      </Link>

      <style>{`
        .group:hover .domain-badge-text { color: #FFFFFF; }
        .group:hover > span { background-color: #10B981 !important; color: #FFFFFF !important; }
      `}</style>
    </motion.div>
  )
}

// ───────── testimonials carousel ─────────

function TestimonialsCarousel({ reviews, reduced }: { reviews: Review[]; reduced: boolean }) {
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const total = reviews.length

  // Responsive pages of 3 (desktop) / 1 (mobile) handled via CSS grid; we paginate by 1.
  useEffect(() => {
    if (reduced || paused || total <= 1) return
    const t = setInterval(() => setIdx((v) => (v + 1) % total), 6000)
    return () => clearInterval(t)
  }, [paused, total, reduced])

  if (total === 0) {
    return (
      <p className="text-center text-[13px] text-ink-500 mb-10">
        Aucun commentaire publié pour le moment. Soyez le premier !
      </p>
    )
  }

  // Visible window: on desktop we show up to 3 starting from idx
  const shown = [0, 1, 2].map((o) => reviews[(idx + o) % total])

  return (
    <div
      className="relative mb-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {shown.map((r, i) => (
            <motion.div
              key={`${r.id}-${idx}-${i}`}
              initial={reduced ? false : { opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? undefined : { opacity: 0, x: -20 }}
              transition={{ duration: 0.35, ease: 'easeOut', delay: i * 0.05 }}
              className={`tl-card ${i > 0 ? 'hidden md:block' : ''}`}
            >
              <div className="text-[14px] mb-2" style={{ color: '#F59E0B', letterSpacing: 2 }}>
                {'★'.repeat(r.rating)}
                <span className="text-ink-400">{'★'.repeat(5 - r.rating)}</span>
              </div>
              <p className="text-[13px] text-ink-700 leading-[1.7] mb-4 whitespace-pre-line">{r.content}</p>
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex items-center justify-center rounded-full font-semibold text-[13px]"
                  style={{
                    width: 36,
                    height: 36,
                    background: ['#DBEAFE', '#FCE7F3', '#D1FAE5'][(r.id + i) % 3],
                    color: ['#1E40AF', '#9D174D', '#065F46'][(r.id + i) % 3],
                  }}
                  aria-hidden
                >
                  {r.author_name.slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-ink-900">{r.author_name}</p>
                  {r.author_title && <p className="text-[11px] text-ink-500">{r.author_title}</p>}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {total > 1 && (
        <>
          <button
            onClick={() => setIdx((v) => (v - 1 + total) % total)}
            aria-label="Précédent"
            className="btn-lift absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 bg-white border border-border rounded-full w-9 h-9 flex items-center justify-center text-ink-600 hover:text-ink-900"
          >
            ‹
          </button>
          <button
            onClick={() => setIdx((v) => (v + 1) % total)}
            aria-label="Suivant"
            className="btn-lift absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 bg-white border border-border rounded-full w-9 h-9 flex items-center justify-center text-ink-600 hover:text-ink-900"
          >
            ›
          </button>

          <div className="flex justify-center gap-1.5 mt-6">
            {reviews.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                aria-label={`Aller au témoignage ${i + 1}`}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: i === idx ? 20 : 6,
                  background: i === idx ? '#0A0A0A' : '#D1D5DB',
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ───────── review form ─────────

function ReviewForm() {
  const qc = useQueryClient()
  const [authorName, setAuthorName] = useState('')
  const [authorTitle, setAuthorTitle] = useState('')
  const [content, setContent] = useState('')
  const [rating, setRating] = useState(5)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = useMutation({
    mutationFn: () =>
      publicApi.submitReview({
        author_name: authorName.trim(),
        author_title: authorTitle.trim() || undefined,
        content: content.trim(),
        rating,
      }),
    onSuccess: () => {
      setSent(true)
      setError(null)
      setAuthorName('')
      setAuthorTitle('')
      setContent('')
      setRating(5)
      qc.invalidateQueries({ queryKey: ['public-reviews'] })
    },
    onError: (e: any) => {
      setError(e?.response?.data?.error || 'Une erreur est survenue. Réessayez.')
    },
  })

  if (sent) {
    return (
      <div className="tl-card max-w-2xl mx-auto text-center" style={{ background: '#F8F9FA' }}>
        <p className="text-[42px] mb-3">🎉</p>
        <h3 className="text-[18px] font-semibold text-ink-900 mb-2">Merci pour votre commentaire !</h3>
        <p className="text-[13px] text-ink-500 mb-4">Il sera publié dès qu'un admin l'aura validé.</p>
        <button onClick={() => setSent(false)} className="tl-btn-outline btn-lift text-[13px]">
          Laisser un autre commentaire
        </button>
      </div>
    )
  }

  return (
    <div className="tl-card max-w-2xl mx-auto" style={{ background: '#F8F9FA' }}>
      <h3 className="text-[18px] font-semibold text-ink-900 mb-1">Laissez-nous un commentaire</h3>
      <p className="text-[13px] text-ink-500 mb-5">Votre retour sera publié après validation par notre équipe.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!authorName.trim() || !content.trim()) {
            setError('Nom et message requis.')
            return
          }
          submit.mutate()
        }}
        className="space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-ink-500 font-medium mb-1">Prénom</label>
            <input
              type="text"
              placeholder="Ex : Ahmed"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              maxLength={150}
              required
              className="w-full border border-border rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:border-accent bg-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-ink-500 font-medium mb-1">Statut</label>
            <input
              type="text"
              placeholder="Ex : Étudiant INSAT"
              value={authorTitle}
              onChange={(e) => setAuthorTitle(e.target.value)}
              maxLength={150}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:border-accent bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-ink-500 font-medium mb-1">Votre note</label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className={`text-[22px] ${n <= rating ? '' : 'text-ink-400'}`}
                style={n <= rating ? { color: '#F59E0B' } : undefined}
                aria-label={`${n} étoiles`}
              >
                ★
              </button>
            ))}
            <span className="text-[12px] text-ink-500 ml-2">{rating} sur 5</span>
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-ink-500 font-medium mb-1">Votre message</label>
          <textarea
            placeholder="Partage ce qui t'a marqué : ton parcours, ton superviseur, ton projet favori..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={1500}
            required
            rows={5}
            className="w-full border border-border rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:border-accent resize-none bg-white"
          />
          <p className="text-[11px] text-ink-400 mt-1 text-right">Max 1500 caractères</p>
        </div>

        {error && <p className="text-[12px] text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submit.isPending}
          className="tl-btn-primary btn-lift text-[14px] px-5 py-3 w-full disabled:opacity-60"
        >
          {submit.isPending ? 'Envoi...' : 'Envoyer mon commentaire'}
        </button>
        <p className="text-[11px] text-ink-500 text-center">Modéré sous 48h avant publication</p>
      </form>
    </div>
  )
}

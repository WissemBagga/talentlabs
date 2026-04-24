import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import PublicHeader from '@/components/layout/PublicHeader'
import Footer from '@/components/layout/Footer'

const fadeUp = (delay = 0, reduced: boolean | null | undefined = false) =>
  reduced
    ? { initial: false as const, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0 } }
    : { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.6, delay, ease: 'easeOut' as const } }

export default function About() {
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
              'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(219, 234, 254, 0.5) 0%, rgba(219, 234, 254, 0) 60%)',
          }}
        />
        <div className="relative max-w-4xl mx-auto">
          <span
            className="inline-block text-[12px] font-medium px-4 py-1.5 rounded-full mb-5"
            style={{ background: '#EFF6FF', color: '#2563EB' }}
          >
            À propos
          </span>
          <h1 className="tl-h1 text-[40px] md:text-[56px] text-ink-900 mb-5">
            On ouvre les portes<br /><span style={{ color: '#2563EB' }}>aux étudiants IT tunisiens</span>.
          </h1>
          <p className="text-[16px] md:text-[18px] text-ink-600 max-w-2xl mx-auto leading-[1.6]">
            TalentLab est un état d'esprit : aider les étudiants tunisiens à construire une <strong className="text-ink-900">vraie carrière</strong>, pas juste un diplôme.
          </p>
        </div>
      </section>

      {/* Citation */}
      <section className="px-6 pb-20 max-w-4xl mx-auto">
        <motion.div
          {...fadeUp(0, reduced)}
          className="rounded-card p-8 md:p-10 relative overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255, 255, 255, 0.08) 0%, transparent 60%), linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
          }}
        >
          <svg width="40" height="40" viewBox="0 0 24 24" fill="rgba(255,255,255,0.2)" className="mb-4" aria-hidden>
            <path d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 01-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179zm10 0C13.553 16.227 13 15 13 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 01-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179z" />
          </svg>
          <p className="text-[18px] md:text-[22px] leading-[1.5] font-medium text-white mb-4">
            Nous sommes des jeunes. Nous comprenons votre problème, et nous vous ouvrons les portes.
          </p>
          <p className="text-[13px]" style={{ color: 'rgba(255, 255, 255, 0.75)' }}>— L'équipe fondatrice TalentLab</p>
        </motion.div>
      </section>

      {/* 4 piliers */}
      <section className="px-6 py-24 bg-white border-t border-b border-border">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp(0, reduced)} className="text-center mb-12">
            <h2 className="tl-h2 text-[30px] md:text-[38px] text-ink-900 mb-3">4 piliers pour ta carrière</h2>
            <p className="text-[14px] text-ink-500">Ce que TalentLab offre concrètement, pas du blabla.</p>
          </motion.div>

          <motion.div
            initial={reduced ? false : 'hidden'}
            whileInView={reduced ? undefined : 'show'}
            viewport={{ once: true, amount: 0.15 }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {[
              { n: 1, title: 'Construire de solides compétences', desc: 'Roadmaps claires, projets concrets alignés avec le marché, certifications ciblées.', icon: '🧠' },
              { n: 2, title: 'Créer un CV professionnel', desc: 'Format ATS-compatible, mots-clés optimisés par domaine, noté sur 100 par ton superviseur.', icon: '📄' },
              { n: 3, title: 'Construire un GitHub solide', desc: "Portfolio de 3-5 projets concrets, commits réguliers, README soignés, démos déployées.", icon: '📦' },
              { n: 4, title: 'Avoir un LinkedIn pro', desc: 'Profil optimisé : photo, titre percutant, projets épinglés, recommandations superviseur.', icon: '💼' },
            ].map((p) => (
              <motion.div
                key={p.n}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
                className="tl-card tl-card-hover flex gap-4 items-start"
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-[24px] shrink-0"
                  style={{ background: '#EFF6FF' }}
                >
                  {p.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="text-[11px] font-bold px-2 py-0.5 rounded-md"
                      style={{ background: '#DBEAFE', color: '#1E40AF' }}
                    >
                      {String(p.n).padStart(2, '0')}
                    </span>
                    <h3 className="text-[16px] font-semibold text-ink-900">{p.title}</h3>
                  </div>
                  <p className="text-[13px] text-ink-500 leading-[1.6]">{p.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Équipe fondatrice */}
      <section className="px-6 py-24 max-w-4xl mx-auto">
        <motion.div {...fadeUp(0, reduced)}>
          <span
            className="inline-block text-[11px] font-semibold uppercase tracking-wider mb-3"
            style={{ color: '#7C3AED' }}
          >
            Qui est derrière TalentLab
          </span>
          <h2 className="tl-h2 text-[30px] md:text-[38px] text-ink-900 mb-8">L'équipe fondatrice</h2>
        </motion.div>

        <motion.div
          {...fadeUp(0.1, reduced)}
          className="rounded-card p-8 flex flex-col md:flex-row gap-6 items-start md:items-center"
          style={{ background: '#FAF5FF', border: '1px solid #E9D5FF' }}
        >
          <div
            className="w-20 h-20 rounded-card flex items-center justify-center text-[40px] shrink-0 bg-white"
            style={{ border: '1px solid #E9D5FF' }}
          >
            👥
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#7C3AED' }}>
              🚀 Équipe fondatrice
            </p>
            <h3 className="text-[20px] font-semibold text-ink-900 mb-2">Jeunes ingénieurs tunisiens</h3>
            <p className="text-[14px] text-ink-600 leading-[1.7] mb-3">
              Co-fondateurs issus d'écoles tunisiennes de renom (ENIG, INSAT, ENIT, FST…) avec des expertises en
              cybersécurité, data science, développement web et management.
            </p>
            <p className="text-[13px] italic" style={{ color: '#6D28D9' }}>
              « Nous avons créé TalentLab parce qu'on aurait aimé avoir cette plateforme quand nous étions étudiants. »
            </p>
          </div>
        </motion.div>
      </section>

      {/* 2 rôles */}
      <section className="px-6 py-24 bg-white border-t border-b border-border">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp(0, reduced)} className="text-center mb-12">
            <h2 className="tl-h2 text-[30px] md:text-[38px] text-ink-900 mb-3">Les 2 rôles principaux</h2>
            <p className="text-[14px] text-ink-500">Choisis celui qui correspond à ta motivation.</p>
          </motion.div>

          <motion.div
            initial={reduced ? false : 'hidden'}
            whileInView={reduced ? undefined : 'show'}
            viewport={{ once: true, amount: 0.15 }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
              className="tl-card tl-card-hover"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="tl-emoji-42">🎓</div>
                <h3 className="text-[20px] font-semibold text-ink-900">Abonné</h3>
              </div>
              <p className="text-[12px] font-semibold mb-4" style={{ color: '#2563EB' }}>📚 Rattaché à un domaine · 30 TND/mois</p>
              <ul className="text-[13px] text-ink-600 leading-[1.8] space-y-1.5">
                <li>✓ Projets concrets alignés avec le marché</li>
                <li>✓ Certifications (gratuites ou réduites)</li>
                <li>✓ CV format ATS + portfolio GitHub</li>
                <li>✓ Coaching stage PFE</li>
                <li>✓ Un superviseur technique dédié</li>
              </ul>
            </motion.div>

            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
              className="tl-card tl-card-hover"
              style={{ borderColor: '#C4B5FD', borderWidth: 1.5 }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="tl-emoji-42">👑</div>
                <h3 className="text-[20px] font-semibold text-ink-900">Superviseur Technique</h3>
              </div>
              <p className="text-[12px] font-semibold mb-4" style={{ color: '#7C3AED' }}>👑 1 par domaine · 16 au total</p>
              <ul className="text-[13px] text-ink-600 leading-[1.8] space-y-1.5">
                <li>✓ Guider une équipe d'abonnés</li>
                <li>✓ Ajouter contenu (phases/projets/certifs)</li>
                <li>✓ Informer des nouveautés tech du domaine</li>
                <li>✓ Commenter les CV sous 72h</li>
              </ul>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA Final — rejoindre */}
      <section
        className="px-6 py-24 relative overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255, 255, 255, 0.08) 0%, transparent 60%), linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
        }}
      >
        <svg aria-hidden className="pointer-events-none absolute inset-0 w-full h-full" style={{ opacity: 0.07 }}>
          <defs>
            <pattern id="aboutDots" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#FFFFFF" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#aboutDots)" />
        </svg>
        <motion.div {...fadeUp(0, reduced)} className="max-w-3xl mx-auto text-center relative">
          <h2 className="tl-h2 text-[30px] md:text-[40px] text-white mb-4">Tu veux gagner de l'argent avec TalentLab ?</h2>
          <p className="text-[15px] mb-7" style={{ color: 'rgba(255, 255, 255, 0.85)' }}>
            Merci de me contacter directement sur WhatsApp — réponse sous 24h.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <a
              href="https://wa.me/21620647916"
              target="_blank"
              rel="noreferrer"
              className="btn-lift inline-block text-[15px] px-6 py-3 rounded-lg font-semibold"
              style={{ background: '#FFFFFF', color: '#1E40AF', boxShadow: '0 4px 14px rgba(0,0,0,0.15)' }}
            >
              💬 Contacter Karim →
            </a>
            <Link
              to="/register"
              className="btn-lift inline-block text-[15px] px-6 py-3 rounded-lg font-medium border"
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                color: '#FFFFFF',
                borderColor: 'rgba(255, 255, 255, 0.3)',
                backdropFilter: 'blur(8px)',
              }}
            >
              Créer mon compte gratuit
            </Link>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  )
}

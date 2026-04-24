import { motion, useReducedMotion } from 'framer-motion'
import PublicHeader from '@/components/layout/PublicHeader'
import Footer from '@/components/layout/Footer'

const fadeUp = (delay = 0, reduced: boolean | null | undefined = false) =>
  reduced
    ? { initial: false as const, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0 } }
    : { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.6, delay, ease: 'easeOut' as const } }

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden className="shrink-0">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
    </svg>
  )
}

export default function FinancialAid() {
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
              'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(209, 250, 229, 0.6) 0%, rgba(209, 250, 229, 0) 60%)',
          }}
        />
        <div className="relative max-w-4xl mx-auto">
          <span
            className="inline-block text-[12px] font-medium px-4 py-1.5 rounded-full mb-5"
            style={{ background: '#D1FAE5', color: '#065F46' }}
          >
            💚 Aide financière
          </span>
          <h1 className="tl-h1 text-[40px] md:text-[56px] text-ink-900 mb-5">
            Personne n'est<br /><span style={{ color: '#059669' }}>laissé derrière</span>.
          </h1>
          <p className="text-[16px] md:text-[18px] text-ink-600 max-w-2xl mx-auto leading-[1.6]">
            Si 30 TND/mois c'est trop lourd pour ta situation, on trouve une solution. Pas de paperasse, pas de justificatif compliqué — juste une discussion WhatsApp.
          </p>
        </div>
      </section>

      {/* 3 niveaux de réduction */}
      <section className="px-6 pb-16 max-w-5xl mx-auto">
        <motion.div {...fadeUp(0, reduced)} className="mb-8">
          <h2 className="tl-h2 text-[26px] md:text-[32px] text-ink-900 mb-2">3 niveaux de réduction</h2>
          <p className="text-[14px] text-ink-500">Chaque situation mérite une réponse sur mesure.</p>
        </motion.div>

        <motion.div
          initial={reduced ? false : 'hidden'}
          whileInView={reduced ? undefined : 'show'}
          viewport={{ once: true, amount: 0.15 }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.15 } } }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {[
            { price: '-50%', amount: '15 TND /mois', cond: 'Bourse universitaire', cond2: 'Budget serré' },
            { price: '-75%', amount: '7,50 TND /mois', cond: 'Situation familiale', cond2: 'difficile' },
            { price: 'GRATUIT', amount: '0 TND', cond: 'Cas humanitaires', cond2: 'Urgence absolue' },
          ].map((a) => (
            <motion.div
              key={a.price}
              variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } } }}
              className="tl-card tl-card-hover text-center"
              style={{ border: '1px solid #D1FAE5' }}
            >
              <p className="text-[36px] font-semibold leading-none mb-3" style={{ color: '#059669', letterSpacing: '-1.2px' }}>
                {a.price}
              </p>
              <p className="text-[16px] font-semibold text-ink-900 mb-2">{a.amount}</p>
              <p className="text-[13px] text-ink-500 leading-[1.5]">
                {a.cond}<br />{a.cond2}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Soutiens concrets */}
      <section className="px-6 pb-16 max-w-5xl mx-auto">
        <motion.div {...fadeUp(0, reduced)} className="mb-6">
          <h2 className="tl-h2 text-[26px] md:text-[32px] text-ink-900 mb-2">Pour les membres actifs, on fait aussi :</h2>
          <p className="text-[14px] text-ink-500">Au-delà de la réduction, voici ce qu'on offre concrètement.</p>
        </motion.div>

        <motion.div
          initial={reduced ? false : 'hidden'}
          whileInView={reduced ? undefined : 'show'}
          viewport={{ once: true, amount: 0.15 }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
          className="grid grid-cols-1 md:grid-cols-2 gap-3"
        >
          {[
            { emoji: '🌐', bg: '#DBEAFE', title: 'Forfait Internet offert', desc: '(Topnet, Orange, Tunisie Telecom, Ooredoo) — 1 à 3 mois' },
            { emoji: '🚌', bg: '#FEF3C7', title: 'Transport Tunis remboursé', desc: 'pour les meetups mensuels et les entretiens pro' },
            { emoji: '💻', bg: '#EDE9FE', title: "Prêt d'un laptop", desc: "si tu n'en as pas (parc de 6 en rotation)" },
            { emoji: '🎓', bg: '#D1FAE5', title: 'Certifs payantes prises en charge', desc: 'AWS, Cisco CCNA, CompTIA, Azure (cas par cas)' },
          ].map((s, i) => (
            <motion.div
              key={i}
              variants={{ hidden: { opacity: 0, x: -10 }, show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: 'easeOut' } } }}
              className="tl-card tl-card-hover flex items-start gap-3"
            >
              <span
                className="inline-flex items-center justify-center rounded-full shrink-0"
                style={{ background: s.bg, width: 40, height: 40, fontSize: 20 }}
              >
                {s.emoji}
              </span>
              <div>
                <p className="text-[14px] font-semibold text-ink-900 mb-1">{s.title}</p>
                <p className="text-[12px] text-ink-500 leading-[1.5]">{s.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Conditions */}
      <section className="px-6 pb-16 max-w-5xl mx-auto">
        <motion.div
          {...fadeUp(0, reduced)}
          className="rounded-card p-6"
          style={{ background: '#ECFDF5', border: '1px solid #D1FAE5' }}
        >
          <p className="text-[14px] font-semibold mb-3" style={{ color: '#065F46' }}>Conditions d'éligibilité</p>
          <ul className="text-[13px] leading-[1.9] space-y-1" style={{ color: '#047857' }}>
            <li>• Membre actif depuis 3 mois minimum</li>
            <li>• Ambassadeurs TalentLab prioritaires</li>
            <li>• Fonds limité — premier arrivé, premier servi</li>
            <li>• Réponse sous 7 jours (WhatsApp uniquement)</li>
            <li>• Confidentialité garantie — aucune information n'est partagée</li>
          </ul>
        </motion.div>
      </section>

      {/* CTA WhatsApp */}
      <section className="px-6 pb-24 max-w-5xl mx-auto text-center">
        <motion.a
          href="https://wa.me/21620647916?text=Bonjour%20Karim%2C%20je%20souhaite%20faire%20une%20demande%20d%27aide%20financi%C3%A8re"
          target="_blank"
          rel="noreferrer"
          animate={reduced ? undefined : { scale: [1, 1.03, 1] }}
          transition={reduced ? undefined : { duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          whileHover={reduced ? undefined : { scale: 1.05 }}
          whileTap={reduced ? undefined : { scale: 0.98 }}
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-lg text-[15px] font-semibold text-white"
          style={{ background: '#25D366', boxShadow: '0 8px 24px rgba(37, 211, 102, 0.25)' }}
        >
          <WhatsAppIcon size={20} />
          Faire une demande sur WhatsApp
        </motion.a>
        <p className="text-[12px] text-ink-500 mt-4">+216 20 647 916 · Réponse sous 24h · Confidentialité garantie</p>
      </section>

      <Footer />
    </div>
  )
}

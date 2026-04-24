import { Link } from 'react-router-dom'

// Icônes sociales SVG inline (monochromes, couleur au hover)
function IconLinkedIn({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.063 2.063 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}
function IconInstagram({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  )
}
function IconWhatsApp({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
    </svg>
  )
}
function IconYouTube({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

const FOOTER_LINK_CLS =
  'relative text-[13px] hover:text-ink-900 transition-colors footer-link inline-block'

export default function Footer() {
  return (
    <footer style={{ background: '#F3F4F6' }} className="px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span
                className="w-[34px] h-[34px] rounded-[7px] flex items-center justify-center"
                style={{ background: '#FFFFFF', border: '1px solid #D1D5DB' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M4 18L10 12L14 15L20 7" stroke="#0A0A0A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M15 7H20V12" stroke="#0A0A0A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="font-semibold text-[16px]" style={{ color: '#0A0A0A', letterSpacing: '-0.5px' }}>TalentLab</span>
            </div>
            <p className="text-[13px] leading-[1.7]" style={{ color: '#525252' }}>
              La plateforme SaaS tunisienne qui rend les étudiants IT recrutables avant la fin de leurs études.
            </p>
            <p className="text-[11px] mt-4" style={{ color: '#737373' }}>🇹🇳 Made in Tunis · Fondé en 2026</p>
          </div>

          {/* Plateforme */}
          <div>
            <h4 className="text-[13px] font-semibold mb-3" style={{ color: '#0A0A0A' }}>Plateforme</h4>
            <ul className="space-y-2 text-[13px]" style={{ color: '#525252' }}>
              <li><Link to="/domaines" className={FOOTER_LINK_CLS}>Domaines</Link></li>
              <li><Link to="/a-propos" className={FOOTER_LINK_CLS}>À propos</Link></li>
              <li><Link to="/communaute" className={FOOTER_LINK_CLS}>Communauté</Link></li>
              <li><Link to="/aide-financiere" className={FOOTER_LINK_CLS}>Aide financière</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[13px] font-semibold mb-3" style={{ color: '#0A0A0A' }}>Contact</h4>
            <ul className="space-y-2 text-[13px]" style={{ color: '#525252' }}>
              <li>
                <a href="https://wa.me/21620647916" target="_blank" rel="noreferrer" className={FOOTER_LINK_CLS}>
                  WhatsApp · +216 20 647 916
                </a>
              </li>
              <li>
                <a href="mailto:karim@talentlab.tn" className={FOOTER_LINK_CLS}>karim@talentlab.tn</a>
              </li>
            </ul>
          </div>

          {/* Légal */}
          <div>
            <h4 className="text-[13px] font-semibold mb-3" style={{ color: '#0A0A0A' }}>Accès</h4>
            <ul className="space-y-2 text-[13px]" style={{ color: '#525252' }}>
              <li><Link to="/register" className={FOOTER_LINK_CLS}>Créer un compte</Link></li>
              <li><Link to="/login" className={FOOTER_LINK_CLS}>Se connecter</Link></li>
            </ul>
          </div>
        </div>

        {/* Social icons */}
        <div className="flex justify-center gap-3 pt-6 mb-4" style={{ borderTop: '1px solid #E5E7EB' }}>
          {[
            { href: 'https://www.linkedin.com/', label: 'LinkedIn', color: '#0A66C2', Icon: IconLinkedIn },
            { href: 'https://www.instagram.com/', label: 'Instagram', color: '#E4405F', Icon: IconInstagram },
            { href: 'https://wa.me/21620647916', label: 'WhatsApp', color: '#25D366', Icon: IconWhatsApp },
            { href: 'https://www.youtube.com/', label: 'YouTube', color: '#FF0000', Icon: IconYouTube },
          ].map(({ href, label, color, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className="social-icon w-9 h-9 flex items-center justify-center rounded-full transition-all"
              style={{ color: '#525252', border: '1px solid transparent' }}
              data-hovercolor={color}
            >
              <Icon size={16} />
            </a>
          ))}
        </div>

        <div className="text-center text-[12px]" style={{ color: '#737373' }}>
          © {new Date().getFullYear()} TalentLab · Tous droits réservés · Made with ♥ in 🇹🇳
        </div>
      </div>

      <style>{`
        .footer-link::after {
          content: '';
          position: absolute;
          left: 0;
          bottom: -2px;
          width: 100%;
          height: 1px;
          background: #0A0A0A;
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.2s ease;
        }
        .footer-link:hover::after { transform: scaleX(1); }

        .social-icon:hover { background: #FFFFFF; border-color: #E5E7EB !important; }
        .social-icon[data-hovercolor="#0A66C2"]:hover { color: #0A66C2; }
        .social-icon[data-hovercolor="#E4405F"]:hover { color: #E4405F; }
        .social-icon[data-hovercolor="#25D366"]:hover { color: #25D366; }
        .social-icon[data-hovercolor="#FF0000"]:hover { color: #FF0000; }

        @media (prefers-reduced-motion: reduce) {
          .footer-link::after, .social-icon { transition: none !important; }
        }
      `}</style>
    </footer>
  )
}

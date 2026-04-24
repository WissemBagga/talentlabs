import { Link } from 'react-router-dom'
import type { Domain } from '@/types'

export default function DomainCard({ domain, basePath = '/domaines' }: { domain: Domain; basePath?: string }) {
  const isActive = domain.status === 'active'

  return (
    <Link
      to={`${basePath}/${domain.slug}`}
      className={`group tl-card tl-card-square tl-card-hover block no-underline text-inherit relative ${isActive ? 'domain-active' : ''}`}
      style={isActive ? { borderColor: '#10B981', borderWidth: 1.5 } : { opacity: 0.8 }}
    >
      {isActive && (
        <span
          className="absolute text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md transition-colors"
          style={{ background: '#D1FAE5', color: '#065F46', top: 10, right: 10 }}
        >
          ACTIF
        </span>
      )}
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
        <p className="text-[11px] font-medium mt-auto" style={{ color: '#F59E0B' }}>
          ● Recrutement
        </p>
      )}
    </Link>
  )
}

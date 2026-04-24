import { Link } from 'react-router-dom'
import type { Phase } from '@/types'

export default function PhaseCard({ phase }: { phase: Phase }) {
  const empty = phase.is_empty || !phase.title
  return (
    <Link
      to={`/phases/${phase.id}`}
      className={`tl-card tl-card-square block no-underline text-inherit ${empty ? 'bg-amber-50/40' : ''}`}
    >
      <div>
        <div className="tl-emoji-32 mb-[14px]">{phase.emoji || '📂'}</div>
        <p className="text-[11px] text-accent font-semibold uppercase tracking-wider mb-[4px]">
          Phase {phase.position}
        </p>
        <h4 className="text-[15px] font-semibold text-ink-900 mb-[8px]">
          {phase.title || <em className="text-amber-700 font-normal">[à remplir]</em>}
        </h4>
        {phase.subtitle && <p className="text-[12px] text-ink-500 leading-[1.5]">{phase.subtitle}</p>}
      </div>
      <p className="text-[13px] text-accent font-medium">
        {phase.projects_count || 0} projets
        {phase.duration_hours ? ` · ${phase.duration_hours}h` : ''}
      </p>
    </Link>
  )
}

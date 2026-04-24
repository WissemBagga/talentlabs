import { Link } from 'react-router-dom'
import type { Project } from '@/types'

export default function ProjectCard({ project }: { project: Project }) {
  const difficultyLabel = ['Débutant', 'Débutant+', 'Intermédiaire', 'Avancé', 'Expert'][project.difficulty - 1] || 'Avancé'
  const stack = (project.stack || []).slice(0, 3)
  return (
    <Link to={`/projects/${project.id}`} className="tl-card block no-underline text-inherit">
      <div className="flex justify-between items-start mb-[10px]">
        <p className="text-[11px] text-ink-400">Projet {project.position}</p>
        <span className="text-[11px] px-[8px] py-[2px] rounded-md bg-accent-soft text-accent">
          {difficultyLabel}
        </span>
      </div>
      <h4 className="text-[15px] font-semibold text-ink-900 mb-[6px]">
        {project.title || <em className="text-ink-400">[à remplir]</em>}
      </h4>
      {project.short_description && (
        <p className="text-[13px] text-ink-500 leading-[1.5] mb-[12px]">{project.short_description}</p>
      )}
      <div className="flex gap-[6px] flex-wrap mb-[12px]">
        {stack.map((s) => (
          <span key={s} className="text-[11px] px-[8px] py-[2px] rounded-md bg-gray-100 text-ink-500">{s}</span>
        ))}
      </div>
      <div className="flex justify-between items-center text-[12px] text-ink-400">
        <span>{project.duration_hours || '—'}h</span>
        <span>{project.students_started} étudiants</span>
      </div>
    </Link>
  )
}

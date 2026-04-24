import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { projectsApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'
import type { Project, ExplanationPage } from '@/types'

function formatFileSize(bytes?: number | null): string {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

function formatDate(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  const days = Math.floor((Date.now() - d.getTime()) / 86400000)
  if (days === 0) return "aujourd'hui"
  if (days === 1) return 'hier'
  if (days < 7) return `il y a ${days} jours`
  return d.toLocaleDateString('fr-FR')
}

// Gradient par slug de domaine — cohérent avec la charte
function domainGradient(slug?: string): string {
  const map: Record<string, string> = {
    'cybersecurite': 'linear-gradient(135deg, #7F1D1D 0%, #991B1B 50%, #1F2937 100%)',
    'cyber-offensive': 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #7F1D1D 100%)',
    'data-science-ia': 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 50%, #4F46E5 100%)',
    'ai-engineering': 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #2563EB 100%)',
    'developpement-web': 'linear-gradient(135deg, #0E7490 0%, #0891B2 50%, #0369A1 100%)',
    'agents-ia': 'linear-gradient(135deg, #6D28D9 0%, #7C3AED 50%, #4338CA 100%)',
    'cloud-devops': 'linear-gradient(135deg, #0369A1 0%, #0284C7 50%, #475569 100%)',
    'mobile': 'linear-gradient(135deg, #065F46 0%, #047857 50%, #059669 100%)',
    'blockchain': 'linear-gradient(135deg, #78350F 0%, #B45309 50%, #1F2937 100%)',
    'iot-embarques': 'linear-gradient(135deg, #4D7C0F 0%, #65A30D 50%, #1F2937 100%)',
    'ux-ui': 'linear-gradient(135deg, #831843 0%, #BE185D 50%, #7C3AED 100%)',
    'game-dev': 'linear-gradient(135deg, #581C87 0%, #7C3AED 50%, #1E293B 100%)',
    'data-engineering': 'linear-gradient(135deg, #1E40AF 0%, #0F766E 50%, #1F2937 100%)',
    'product-ux': 'linear-gradient(135deg, #0F766E 0%, #0891B2 50%, #1E3A8A 100%)',
    'qa-test': 'linear-gradient(135deg, #166534 0%, #059669 50%, #0F766E 100%)',
    'fintech': 'linear-gradient(135deg, #14532D 0%, #047857 50%, #1E3A8A 100%)',
  }
  return map[slug || ''] || 'linear-gradient(135deg, #1F2937 0%, #374151 50%, #111827 100%)'
}

const DIFFICULTY_META = [
  { label: 'Débutant', color: '#059669', bg: '#ECFDF5' },
  { label: 'Débutant+', color: '#0891B2', bg: '#ECFEFF' },
  { label: 'Intermédiaire', color: '#2563EB', bg: '#EFF6FF' },
  { label: 'Avancé', color: '#D97706', bg: '#FFFBEB' },
  { label: 'Expert', color: '#DC2626', bg: '#FEF2F2' },
]

export default function ProjectView() {
  const { id } = useParams<{ id: string }>()
  const qc = useQueryClient()
  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.get(parseInt(id!)),
    enabled: !!id,
  })
  const startMut = useMutation({
    mutationFn: () => projectsApi.markStarted(parseInt(id!)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['project', id] }),
  })

  if (isLoading) return <div className="min-h-screen bg-bg"><DashboardHeader /><Loading /></div>
  if (!project) return <div className="min-h-screen bg-bg"><DashboardHeader /><div className="p-12 text-center text-ink-500">Projet introuvable</div></div>

  const diff = DIFFICULTY_META[(project.difficulty || 3) - 1] || DIFFICULTY_META[3]
  const gradient = domainGradient(project.domain?.slug)
  const hasCover = !!project.cover_image_url

  const resources = [
    { label: 'Cahier des charges', url: project.pdf_cahier_url, icon: '📘', desc: 'PDF détaillé', color: '#DC2626' },
    { label: 'Archive starter', url: project.zip_starter_url, icon: '📦', desc: 'Code de démarrage', color: '#7C3AED' },
    { label: 'Vidéo démo', url: project.video_demo_url, icon: '🎬', desc: 'Approche guidée', color: '#2563EB' },
  ]

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />

      {/* ═══════════════════════════ HERO ═══════════════════════════ */}
      <div
        className="relative w-full"
        style={{
          minHeight: 280,
          background: hasCover
            ? `linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.85) 100%), url(${project.cover_image_url}) center/cover`
            : gradient,
        }}
      >
        <div className="max-w-7xl mx-auto px-6 pt-5 pb-8">
          {/* Breadcrumb */}
          <p className="text-[12px] text-white/80 mb-5 flex flex-wrap items-center gap-1.5">
            <Link to="/dashboard" className="text-white/70 hover:text-white no-underline">Domaines</Link>
            {project.domain && <>
              <span className="text-white/40">/</span>
              <Link to={`/dashboard/domaines/${project.domain.slug}`} className="text-white/70 hover:text-white no-underline">
                {project.domain.icon} {project.domain.name}
              </Link>
            </>}
            {project.phase && <>
              <span className="text-white/40">/</span>
              <Link to={`/phases/${project.phase.id}`} className="text-white/70 hover:text-white no-underline">
                Phase {project.phase.position}
              </Link>
            </>}
            <span className="text-white/40">/</span>
            <span className="text-white font-medium truncate">{project.title || '[Sans titre]'}</span>
          </p>

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span
              className="text-[11px] font-semibold px-2.5 py-1 rounded-md"
              style={{ background: diff.bg, color: diff.color }}
            >
              📈 {diff.label}
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-white/15 text-white backdrop-blur-sm">
              ⏱ {project.duration_hours || '—'}h de travail
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-white/15 text-white backdrop-blur-sm">
              Projet {project.position}
            </span>
            {project.status === 'draft' && (
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-amber-400/90 text-amber-900">
                Brouillon
              </span>
            )}
          </div>

          {/* Title + Short description */}
          <h1 className="text-white text-[28px] md:text-[38px] font-bold leading-[1.15] mb-3" style={{ letterSpacing: '-0.8px' }}>
            {project.title || <em className="text-white/60 font-normal">[Projet à remplir]</em>}
          </h1>
          {project.short_description && (
            <p className="text-white/90 text-[15px] md:text-[17px] leading-[1.55] max-w-3xl">
              {project.short_description}
            </p>
          )}

          {/* Stack */}
          {project.stack && project.stack.length > 0 && (
            <div className="flex gap-2 flex-wrap mt-5">
              {project.stack.map((s) => (
                <span key={s} className="text-[12px] px-3 py-1.5 rounded-md bg-white/20 text-white backdrop-blur-sm font-medium">
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════════════════ MAIN GRID ═══════════════════════════ */}
      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ─────── Colonne principale ─────── */}
        <article className="lg:col-span-2 space-y-6">

          {/* Stats cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard icon="⏱" label="Durée" value={`${project.duration_hours || '—'}h`} />
            <StatCard icon="📈" label="Niveau" value={diff.label} valueColor={diff.color} />
            <StatCard icon="👥" label="Étudiants" value={`${project.students_started}`} />
            <StatCard icon="👁" label="Vues" value={`${project.views_count}`} />
          </div>

          {/* Contexte professionnel */}
          {project.professional_context && (
            <section className="rounded-card p-5 border" style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)', borderColor: '#FDE68A' }}>
              <div className="flex items-center gap-2 mb-2.5">
                <span className="text-[18px]">💼</span>
                <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#92400E' }}>Contexte professionnel</p>
              </div>
              <p className="text-[14px] leading-[1.7]" style={{ color: '#78350F' }}>{project.professional_context}</p>
            </section>
          )}

          {/* Objectifs d'apprentissage */}
          {project.learning_objectives && project.learning_objectives.length > 0 && (
            <section className="tl-card">
              <h2 className="text-[18px] font-semibold text-ink-900 mb-3 flex items-center gap-2">
                <span>🎯</span> Ce que tu vas apprendre
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {project.learning_objectives.map((o, i) => (
                  <li key={i} className="flex items-start gap-2 text-[13px] text-ink-600 leading-[1.55]">
                    <span className="text-[#059669] font-bold mt-0.5">✓</span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Description détaillée */}
          {project.full_description && (
            <section className="tl-card">
              <h2 className="text-[18px] font-semibold text-ink-900 mb-3 flex items-center gap-2">
                <span>📝</span> Description détaillée
              </h2>
              <div className="text-[14px] text-ink-700 leading-[1.75] whitespace-pre-line">
                {project.full_description}
              </div>
            </section>
          )}

          {/* Méthodologie — timeline visuelle */}
          {project.methodology_steps && project.methodology_steps.length > 0 && (
            <section className="tl-card">
              <h2 className="text-[18px] font-semibold text-ink-900 mb-5 flex items-center gap-2">
                <span>🛠️</span> Méthodologie étape par étape
              </h2>
              <ol className="relative border-l-2 border-[#E5E7EB] ml-4 space-y-6">
                {project.methodology_steps.map((step, idx) => (
                  <li key={idx} className="ml-6 relative">
                    <span
                      className="absolute -left-[35px] flex items-center justify-center w-7 h-7 rounded-full text-white text-[12px] font-bold"
                      style={{ background: '#2563EB', boxShadow: '0 0 0 4px #FFFFFF' }}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex items-baseline gap-2 flex-wrap mb-1.5">
                      <h3 className="text-[15px] font-semibold text-ink-900">{step.title}</h3>
                      {step.duration && (
                        <span className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-ink-500">{step.duration}</span>
                      )}
                    </div>
                    <p className="text-[13px] text-ink-600 leading-[1.65]">{step.description}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Critères + Pièges — 2 colonnes */}
          {((project.success_criteria && project.success_criteria.length > 0) || (project.pitfalls && project.pitfalls.length > 0)) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {project.success_criteria && project.success_criteria.length > 0 && (
                <section className="rounded-card p-5 border" style={{ background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)', borderColor: '#A7F3D0' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[18px]">✅</span>
                    <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#065F46' }}>Critères de réussite</p>
                  </div>
                  <ul className="space-y-1.5">
                    {project.success_criteria.map((c, i) => (
                      <li key={i} className="text-[13px] flex items-start gap-2 leading-[1.55]" style={{ color: '#064E3B' }}>
                        <span className="font-bold mt-0.5">✓</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {project.pitfalls && project.pitfalls.length > 0 && (
                <section className="rounded-card p-5 border" style={{ background: 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)', borderColor: '#FECACA' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[18px]">⚠️</span>
                    <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#991B1B' }}>Pièges à éviter</p>
                  </div>
                  <ul className="space-y-1.5">
                    {project.pitfalls.map((p, i) => (
                      <li key={i} className="text-[13px] flex items-start gap-2 leading-[1.55]" style={{ color: '#7F1D1D' }}>
                        <span className="font-bold mt-0.5">✗</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}

          {/* 📸 Screenshots */}
          <ScreenshotsSection project={project} />

          {/* 📘 Cahier des charges PDF enrichi */}
          <SpecsPdfSection project={project} />

          {/* 📖 Pages explicatives */}
          <ExplanationPagesSection project={project} />

        </article>

        {/* ─────── Sidebar sticky ─────── */}
        <aside className="lg:col-span-1">
          <div className="lg:sticky lg:top-6 space-y-4">

            {/* CTA principal */}
            <div className="tl-card">
              <button
                onClick={() => startMut.mutate()}
                disabled={startMut.isPending}
                className="tl-btn-primary btn-lift w-full text-[14px] py-3"
              >
                {startMut.isPending ? 'Enregistrement…' : '🚀 Je commence ce projet'}
              </button>
              <a
                href="https://wa.me/21620647916"
                target="_blank"
                rel="noreferrer"
                className="tl-btn-outline btn-lift w-full text-[13px] py-2.5 mt-2 text-center block no-underline"
              >
                💬 Question au Superviseur
              </a>
              <p className="text-[11px] text-ink-400 text-center mt-3">
                {project.students_started} étudiants · {project.views_count} vues
              </p>
            </div>

            {/* Ressources téléchargeables */}
            <div className="tl-card">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500 mb-3">📚 Ressources</p>
              <div className="space-y-2">
                {resources.map((r) => (
                  <div key={r.label} className="flex items-center gap-3 py-1.5">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-[16px] flex-shrink-0"
                      style={{ background: `${r.color}15` }}
                    >
                      {r.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-ink-900 truncate">{r.label}</p>
                      <p className="text-[11px] text-ink-500">{r.desc}</p>
                    </div>
                    {r.url ? (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-medium px-2.5 py-1 rounded-md hover:bg-gray-50 transition"
                        style={{ color: r.color, border: `1px solid ${r.color}40` }}
                      >
                        ⬇
                      </a>
                    ) : (
                      <span className="text-[10px] px-2 py-1 rounded-md bg-gray-100 text-ink-400">Bientôt</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Superviseur */}
            {project.domain && (
              <div className="tl-card">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500 mb-3">👤 Domaine</p>
                <Link
                  to={`/dashboard/domaines/${project.domain.slug}`}
                  className="flex items-center gap-3 no-underline text-inherit"
                >
                  <div
                    className="w-11 h-11 rounded-lg flex items-center justify-center text-[22px] flex-shrink-0"
                    style={{ background: gradient }}
                  >
                    {project.domain.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-ink-900 truncate">{project.domain.name}</p>
                    <p className="text-[11px] text-ink-500">Voir tous les projets →</p>
                  </div>
                </Link>
              </div>
            )}

          </div>
        </aside>
      </div>

      {/* CTA sticky mobile uniquement */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-border p-3 z-40 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
        <button
          onClick={() => startMut.mutate()}
          disabled={startMut.isPending}
          className="tl-btn-primary btn-lift w-full text-[14px] py-3"
        >
          {startMut.isPending ? 'Enregistrement…' : '🚀 Je commence ce projet'}
        </button>
      </div>
      <div className="lg:hidden h-[80px]" aria-hidden />

    </div>
  )
}

// ═══════════════════════════════════════════════════════
// 📊 Stat card
// ═══════════════════════════════════════════════════════

function StatCard({ icon, label, value, valueColor }: { icon: string; label: string; value: string; valueColor?: string }) {
  return (
    <div className="tl-card text-center py-3 px-2">
      <p className="text-[22px] mb-1">{icon}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-500 mb-0.5">{label}</p>
      <p className="text-[15px] font-bold" style={{ color: valueColor || '#0A0A0A' }}>{value}</p>
    </div>
  )
}

// ═══════════════════════════════════════════════════════
// 📸 Résultat attendu — exactement 3 photos horizontales
// ═══════════════════════════════════════════════════════

function ScreenshotsSection({ project }: { project: Project }) {
  const [lightbox, setLightbox] = useState<string | null>(null)
  const photos = (project.screenshots || []).slice(0, 3)
  if (photos.length === 0) return null

  const fallbackGradients = [
    'linear-gradient(135deg, #1E293B, #0F172A)',
    'linear-gradient(135deg, #7F1D1D, #450A0A)',
    'linear-gradient(135deg, #1E3A8A, #1E40AF)',
  ]
  const slots: (string | null)[] = [photos[0] || null, photos[1] || null, photos[2] || null]

  return (
    <section className="tl-card">
      <h2 className="text-[18px] font-semibold text-ink-900 mb-4 flex items-center gap-2">
        <span>📸</span> Résultat attendu
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {slots.map((url, i) => (
          <button
            key={i}
            type="button"
            onClick={() => url && setLightbox(url)}
            className="aspect-[16/10] rounded-lg overflow-hidden border border-border relative group transition hover:scale-[1.02]"
            style={{
              background: url ? `url(${url}) center/cover` : fallbackGradients[i],
              cursor: url ? 'zoom-in' : 'default',
            }}
            aria-label={url ? `Voir la photo ${i + 1} en grand` : `Photo ${i + 1} non disponible`}
            disabled={!url}
          >
            {!url && (
              <div className="absolute inset-0 flex items-center justify-center text-white/60 text-[12px] font-medium">
                Photo {i + 1}
              </div>
            )}
            {url && (
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                <span className="text-white text-[12px] font-medium bg-black/50 px-3 py-1 rounded-md">🔍 Agrandir</span>
              </div>
            )}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-ink-500 mt-3">Clique sur une photo pour l'agrandir.</p>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-6"
          onClick={() => setLightbox(null)}
        >
          <img src={lightbox} alt="Résultat attendu" className="max-w-full max-h-full object-contain rounded-lg" loading="lazy" />
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-5 right-5 text-white text-[24px] bg-white/10 rounded-full w-10 h-10 flex items-center justify-center hover:bg-white/20"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>
      )}
    </section>
  )
}

// ═══════════════════════════════════════════════════════
// 📘 Cahier des charges PDF
// ═══════════════════════════════════════════════════════

function SpecsPdfSection({ project }: { project: Project }) {
  if (!project.specs_pdf_url) {
    return (
      <div
        className="rounded-card p-5 text-center text-[13px]"
        style={{ background: '#FAFAFA', border: '1px dashed #D1D5DB', color: '#737373' }}
      >
        📘 Pas encore de cahier des charges uploadé. Ton superviseur est en train de le préparer.
      </div>
    )
  }

  return (
    <section className="tl-card">
      <h2 className="text-[18px] font-semibold text-ink-900 mb-4 flex items-center gap-2">
        <span>📘</span> Cahier des charges
      </h2>
      <div className="flex gap-4 items-start">
        <div
          className="shrink-0 w-16 h-20 rounded-lg flex flex-col items-center justify-center text-white font-bold shadow-md"
          style={{ background: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)' }}
        >
          <span className="text-[10px] tracking-wider">PDF</span>
          <span className="text-[22px] mt-1">📄</span>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-semibold text-ink-900 mb-1">Cahier des charges complet</p>
          {project.specs_pdf_name && (
            <p className="font-mono text-[11px] mb-1 truncate" style={{ color: '#2563EB' }}>{project.specs_pdf_name}</p>
          )}
          <p className="text-[11px] mb-3" style={{ color: '#737373' }}>
            {project.specs_pdf_pages && `${project.specs_pdf_pages} pages · `}
            {formatFileSize(project.specs_pdf_size)}
            {project.specs_uploaded_by && ` · Uploadé par ${project.specs_uploaded_by}`}
            {project.specs_uploaded_at && ` ${formatDate(project.specs_uploaded_at)}`}
          </p>
          <p className="text-[12px] leading-[1.6] mb-3" style={{ color: '#525252' }}>
            Document officiel rédigé par ton superviseur. Tu y trouveras : contexte détaillé, contraintes techniques, schémas d'architecture, exemples de données, FAQ.
          </p>
          <div className="flex gap-2 flex-wrap">
            <a
              href={project.specs_pdf_url}
              download={project.specs_pdf_name || undefined}
              className="tl-btn-primary btn-lift text-[12px] px-4 py-2"
            >
              ⬇ Télécharger
            </a>
            <a
              href={project.specs_pdf_url}
              target="_blank"
              rel="noreferrer"
              className="tl-btn-outline btn-lift text-[12px] px-4 py-2"
            >
              👁 Prévisualiser
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

// ═══════════════════════════════════════════════════════
// 📖 Pages explicatives — grid 2 cards
// ═══════════════════════════════════════════════════════

function ExplanationPagesSection({ project }: { project: Project }) {
  const pages = project.explanation_pages || []

  if (pages.length === 0) {
    return (
      <div
        className="rounded-card p-5 text-center text-[13px]"
        style={{ background: '#FAFAFA', border: '1px dashed #D1D5DB', color: '#737373' }}
      >
        📖 Pas encore de pages explicatives. Ton superviseur ajoutera bientôt des ressources pédagogiques ici.
      </div>
    )
  }

  const defaultGradients = [
    'linear-gradient(135deg, #7F1D1D, #450A0A)',
    'linear-gradient(135deg, #1E3A8A, #1E40AF)',
    'linear-gradient(135deg, #065F46, #064E3B)',
    'linear-gradient(135deg, #4C1D95, #2E1065)',
  ]

  return (
    <section className="tl-card">
      <h2 className="text-[18px] font-semibold text-ink-900 mb-1 flex items-center gap-2">
        <span>📖</span> Pages explicatives
      </h2>
      <p className="text-[12px] mb-4" style={{ color: '#525252' }}>
        Lis ces pages avant de commencer pour bien comprendre le contexte et les concepts.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {pages.map((page: ExplanationPage, index: number) => (
          <Link
            key={page.id}
            to={`/projects/${project.id}/pages/${page.slug}`}
            className="block rounded-lg overflow-hidden border border-border no-underline text-inherit bg-white tl-card-hover"
          >
            <div
              className="h-24 flex items-center justify-center text-white text-[36px]"
              style={{
                background: page.cover_image_url
                  ? `url(${page.cover_image_url}) center/cover`
                  : defaultGradients[index % defaultGradients.length],
              }}
            >
              {!page.cover_image_url && (page.emoji || '📖')}
            </div>
            <div className="p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: '#2563EB' }}>
                📖 Guide
              </p>
              <p className="text-[14px] font-semibold leading-[1.4] mb-1">{page.title}</p>
              {page.subtitle && (
                <p className="text-[11px] leading-[1.5] mb-2" style={{ color: '#525252' }}>{page.subtitle}</p>
              )}
              {page.reading_time && (
                <p className="text-[10px] mb-2" style={{ color: '#737373' }}>
                  ⏱ {page.reading_time} min de lecture
                </p>
              )}
              <div className="text-[11px] font-medium px-3 py-1.5 rounded-md text-center border border-border">
                Lire la page →
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

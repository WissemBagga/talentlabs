import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github.css'
import { projectsApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'

export default function ExplanationPageView() {
  const { id, slug } = useParams<{ id: string; slug: string }>()
  const nav = useNavigate()

  const projectId = Number(id)

  const { data: page, isLoading, error } = useQuery({
    queryKey: ['explanation-page', projectId, slug],
    queryFn: () => projectsApi.getPage(projectId, slug!),
    enabled: !!projectId && !!slug,
  })

  const { data: project } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.get(projectId),
    enabled: !!id,
  })

  if (isLoading) return <div className="min-h-screen bg-bg"><DashboardHeader /><Loading /></div>

  if (error || !page) {
    return (
      <div className="min-h-screen bg-bg">
        <DashboardHeader />
        <div className="max-w-3xl mx-auto px-6 py-16 text-center">
          <div className="text-[48px] mb-3">😕</div>
          <p className="text-[16px] font-semibold text-ink-900 mb-2">Page introuvable</p>
          <p className="text-[13px] text-ink-500 mb-5">Cette page n'existe plus ou a été renommée.</p>
          <Link to={`/projects/${id}`} className="tl-btn-primary btn-lift text-[13px]">← Retour au projet</Link>
        </div>
      </div>
    )
  }

  // Autres pages du même projet (pour suggérer suivant/précédent)
  const otherPages = (project?.explanation_pages || []).filter((p) => p.slug !== slug)

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />

      {/* Header retour */}
      <div className="max-w-3xl mx-auto px-6 py-4">
        <button
          onClick={() => nav(`/projects/${id}`)}
          className="text-[13px] hover:text-ink-900 flex items-center gap-1"
          style={{ color: '#525252' }}
        >
          ← Retour au projet{project?.title ? ` « ${project.title} »` : ''}
        </button>
      </div>

      {/* Cover */}
      {page.cover_image_url ? (
        <div
          className="h-[220px] w-full"
          style={{ background: `url(${page.cover_image_url}) center/cover` }}
          aria-hidden
        />
      ) : (
        <div
          className="h-[160px] w-full flex items-center justify-center text-[72px]"
          style={{ background: 'linear-gradient(135deg, #2563EB, #1E40AF)' }}
          aria-hidden
        >
          <span className="text-white">{page.emoji || '📖'}</span>
        </div>
      )}

      <article className="max-w-3xl mx-auto px-6 py-10">
        <div className="mb-8">
          <span
            className="inline-block text-[11px] font-semibold uppercase tracking-wider mb-3"
            style={{ color: '#2563EB' }}
          >
            📖 Guide pédagogique
          </span>
          <h1 className="text-[30px] md:text-[36px] font-semibold text-ink-900 mb-2 leading-[1.2]" style={{ letterSpacing: '-1px' }}>
            {page.title}
          </h1>
          {page.subtitle && (
            <p className="text-[16px] text-ink-600 leading-[1.6]">{page.subtitle}</p>
          )}
          <div className="flex gap-3 text-[12px] mt-3" style={{ color: '#737373' }}>
            {page.reading_time && <span>⏱ {page.reading_time} min de lecture</span>}
            {page.updated_at && <span>· Mis à jour le {new Date(page.updated_at).toLocaleDateString('fr-FR')}</span>}
          </div>
        </div>

        {/* Markdown content */}
        <div className="prose-markdown">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
          >
            {page.content || ''}
          </ReactMarkdown>
        </div>

        {/* Navigation vers autres pages */}
        {otherPages.length > 0 && (
          <div className="mt-12 pt-8 border-t border-border">
            <p className="text-[14px] font-semibold text-ink-900 mb-4">Continuer à lire</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {otherPages.slice(0, 4).map((p) => (
                <Link
                  key={p.id}
                  to={`/projects/${id}/pages/${p.slug}`}
                  className="tl-card tl-card-hover block no-underline text-inherit"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: '#2563EB' }}>
                    📖 Guide
                  </p>
                  <p className="text-[14px] font-semibold text-ink-900 mb-1">{p.title}</p>
                  {p.subtitle && (
                    <p className="text-[11px] leading-[1.5]" style={{ color: '#525252' }}>{p.subtitle}</p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>

      {/* Styles markdown */}
      <style>{`
        .prose-markdown {
          color: #0A0A0A;
          font-size: 15px;
          line-height: 1.75;
        }
        .prose-markdown h1 { font-size: 28px; font-weight: 600; margin: 36px 0 14px; letter-spacing: -0.8px; }
        .prose-markdown h2 { font-size: 22px; font-weight: 600; margin: 32px 0 12px; letter-spacing: -0.4px; }
        .prose-markdown h3 { font-size: 17px; font-weight: 600; margin: 24px 0 10px; }
        .prose-markdown h4 { font-size: 15px; font-weight: 600; margin: 20px 0 8px; }
        .prose-markdown p { margin: 12px 0; color: #0A0A0A; }
        .prose-markdown ul, .prose-markdown ol { margin: 12px 0; padding-left: 26px; }
        .prose-markdown li { margin: 4px 0; color: #0A0A0A; }
        .prose-markdown a { color: #2563EB; text-decoration: underline; text-underline-offset: 2px; }
        .prose-markdown a:hover { color: #1E40AF; }
        .prose-markdown code:not(pre code) {
          background: #F3F4F6;
          color: #0A0A0A;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 13px;
          font-family: 'SF Mono', Monaco, Consolas, monospace;
        }
        .prose-markdown pre {
          background: #F8F9FA;
          border: 1px solid #E5E7EB;
          border-radius: 8px;
          padding: 14px 16px;
          overflow-x: auto;
          margin: 14px 0;
          font-size: 13px;
          line-height: 1.6;
        }
        .prose-markdown blockquote {
          border-left: 3px solid #2563EB;
          background: #EFF6FF;
          padding: 10px 16px;
          margin: 14px 0;
          color: #1E40AF;
          border-radius: 4px;
        }
        .prose-markdown table {
          border-collapse: collapse;
          margin: 14px 0;
          width: 100%;
          font-size: 14px;
        }
        .prose-markdown th, .prose-markdown td {
          border: 1px solid #E5E7EB;
          padding: 8px 12px;
          text-align: left;
        }
        .prose-markdown th { background: #F3F4F6; font-weight: 600; }
        .prose-markdown hr { border: 0; border-top: 1px solid #E5E7EB; margin: 28px 0; }
        .prose-markdown img { max-width: 100%; border-radius: 8px; margin: 14px 0; }
      `}</style>
    </div>
  )
}

import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github.css'
import { guidesApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'
import type { GuideCategory as GuideCat } from '@/types'

const META: Record<GuideCat, { emoji: string; label: string; gradient: string; accent: string }> = {
  prompts: { emoji: '🤖', label: 'Prompt IA', gradient: 'linear-gradient(135deg, #2563EB, #1E40AF)', accent: '#2563EB' },
  rapports: { emoji: '📝', label: 'Rapport', gradient: 'linear-gradient(135deg, #059669, #047857)', accent: '#059669' },
  cv: { emoji: '📄', label: 'CV', gradient: 'linear-gradient(135deg, #DC2626, #991B1B)', accent: '#DC2626' },
}

export default function GuideDetail() {
  const { category, slug } = useParams<{ category: string; slug: string }>()
  const [copied, setCopied] = useState(false)

  if (!category || !(category in META)) {
    return <Navigate to="/dashboard/guides" replace />
  }
  const cat = category as GuideCat
  const meta = META[cat]

  const { data: guide, isLoading, error } = useQuery({
    queryKey: ['guide', slug],
    queryFn: () => guidesApi.get(slug!),
    enabled: !!slug,
  })

  const { data: siblings } = useQuery({
    queryKey: ['guides', cat],
    queryFn: () => guidesApi.list(cat),
  })

  const copyAll = async () => {
    if (!guide?.content) return
    try {
      await navigator.clipboard.writeText(guide.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  if (isLoading) return <div className="min-h-screen bg-bg"><DashboardHeader /><Loading /></div>

  if (error || !guide) {
    return (
      <div className="min-h-screen bg-bg">
        <DashboardHeader />
        <div className="max-w-3xl mx-auto px-6 py-16 text-center">
          <div className="text-[48px] mb-3">😕</div>
          <p className="text-[16px] font-semibold text-ink-900 mb-2">Guide introuvable</p>
          <p className="text-[13px] text-ink-500 mb-5">Ce guide n'existe plus ou a été renommé.</p>
          <Link to={`/dashboard/guides/${cat}`} className="tl-btn-primary btn-lift text-[13px]">← Retour à la liste</Link>
        </div>
      </div>
    )
  }

  const others = (siblings || []).filter((g) => g.slug !== slug).slice(0, 4)

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />

      <div className="max-w-3xl mx-auto px-6 py-4">
        <Link
          to={`/dashboard/guides/${cat}`}
          className="text-[13px] hover:text-ink-900 flex items-center gap-1 no-underline"
          style={{ color: '#525252' }}
        >
          ← Retour à {meta.label === 'Prompt IA' ? 'Prompts IA' : meta.label + 's'}
        </Link>
      </div>

      <div
        className="h-[160px] w-full flex items-center justify-center text-[72px]"
        style={{ background: meta.gradient }}
        aria-hidden
      >
        <span className="text-white">{guide.emoji || meta.emoji}</span>
      </div>

      <article className="max-w-3xl mx-auto px-6 py-10">
        <div className="mb-8">
          <span
            className="inline-block text-[11px] font-semibold uppercase tracking-wider mb-3"
            style={{ color: meta.accent }}
          >
            {meta.emoji} {meta.label}
          </span>
          <h1 className="text-[30px] md:text-[36px] font-semibold text-ink-900 mb-2 leading-[1.2]" style={{ letterSpacing: '-1px' }}>
            {guide.title}
          </h1>
          {guide.subtitle && (
            <p className="text-[16px] text-ink-600 leading-[1.6]">{guide.subtitle}</p>
          )}
          <div className="flex items-center gap-3 text-[12px] mt-3 flex-wrap" style={{ color: '#737373' }}>
            {guide.reading_time && <span>⏱ {guide.reading_time} min de lecture</span>}
            {guide.updated_at && <span>· Mis à jour le {new Date(guide.updated_at).toLocaleDateString('fr-FR')}</span>}
            {guide.tags && guide.tags.length > 0 && (
              <span>· 🏷 {guide.tags.join(' · ')}</span>
            )}
          </div>

          <div className="mt-5 flex gap-2">
            <button
              onClick={copyAll}
              className="text-[12px] font-medium px-3 py-1.5 rounded-md border transition"
              style={{
                borderColor: copied ? '#059669' : '#E5E7EB',
                color: copied ? '#059669' : '#525252',
                background: copied ? '#ECFDF5' : '#FFFFFF',
              }}
            >
              {copied ? '✓ Copié dans le presse-papier' : '📋 Copier le contenu complet'}
            </button>
          </div>
        </div>

        <div className="prose-markdown">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
          >
            {guide.content || ''}
          </ReactMarkdown>
        </div>

        {others.length > 0 && (
          <div className="mt-12 pt-8 border-t border-border">
            <p className="text-[14px] font-semibold text-ink-900 mb-4">Dans la même catégorie</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {others.map((g) => (
                <Link
                  key={g.id}
                  to={`/dashboard/guides/${cat}/${g.slug}`}
                  className="tl-card tl-card-hover block no-underline text-inherit"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: meta.accent }}>
                    {meta.emoji} {meta.label}
                  </p>
                  <p className="text-[14px] font-semibold text-ink-900 mb-1">{g.title}</p>
                  {g.subtitle && (
                    <p className="text-[11px] leading-[1.5]" style={{ color: '#525252' }}>{g.subtitle}</p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>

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

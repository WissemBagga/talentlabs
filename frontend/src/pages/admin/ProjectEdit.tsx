import { useState, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github.css'
import { projectsApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'
import type { Project, ExplanationPage } from '@/types'

export default function ProjectEdit() {
  const { id } = useParams<{ id: string }>()
  const projectId = Number(id)
  const qc = useQueryClient()

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.get(projectId),
    enabled: !!projectId,
  })

  if (isLoading) return <div className="min-h-screen bg-bg"><DashboardHeader /><Loading /></div>
  if (!project) return <div className="min-h-screen bg-bg"><DashboardHeader /><div className="p-12">Projet introuvable</div></div>

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-5xl mx-auto space-y-6">
        <Link to={`/admin/content/${project.domain?.slug}`} className="text-[13px] text-ink-500 hover:text-ink-900">
          ← Retour {project.domain?.name ? `au domaine ${project.domain.name}` : 'au domaine'}
        </Link>

        <div className="tl-card">
          <div className="flex items-center gap-3 flex-wrap mb-2">
            <span
              className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                project.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {project.status}
            </span>
            <span className="text-[11px] text-ink-500">
              {project.domain?.icon} {project.domain?.name} · Phase {project.phase?.position}
            </span>
          </div>
          <h1 className="text-[22px] font-semibold text-ink-900">
            {project.title || <span className="italic text-ink-400">(sans titre)</span>}
          </h1>
          <p className="text-[12px] text-ink-400 mt-1">ID #{project.id} · Créé le {project.created_at ? new Date(project.created_at).toLocaleDateString('fr-FR') : '—'}</p>
        </div>

        <BasicInfoForm project={project} />
        <PedagogicalForm project={project} />
        <UploadsSection project={project} />
        <ExplanationPagesEditor projectId={project.id} pages={project.explanation_pages || []} onChange={() => qc.invalidateQueries({ queryKey: ['project', id] })} />

        <div className="tl-card flex justify-between items-center">
          <div>
            <p className="text-[13px] font-semibold text-ink-900">Danger zone</p>
            <p className="text-[11px] text-ink-500">Supprimer définitivement ce projet (irréversible).</p>
          </div>
          <DeleteButton projectId={project.id} domainSlug={project.domain?.slug} />
        </div>
      </section>
    </div>
  )
}

// ═════════════════════════════════════════════════════════
// 1. Infos base
// ═════════════════════════════════════════════════════════

function BasicInfoForm({ project }: { project: Project }) {
  const qc = useQueryClient()
  const [form, setForm] = useState<{
    title: string; short_description: string; stack: string;
    difficulty: number; duration_hours: number; status: 'draft' | 'published';
  }>({
    title: project.title || '',
    short_description: project.short_description || '',
    stack: (project.stack || []).join(', '),
    difficulty: project.difficulty || 3,
    duration_hours: project.duration_hours || 20,
    status: (project.status as 'draft' | 'published') || 'draft',
  })
  const [saved, setSaved] = useState(false)

  const update = useMutation({
    mutationFn: () => projectsApi.update(project.id, {
      title: form.title,
      short_description: form.short_description,
      stack: form.stack.split(',').map((s) => s.trim()).filter(Boolean),
      difficulty: form.difficulty,
      duration_hours: form.duration_hours,
      status: form.status as 'draft' | 'published',
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['project', String(project.id)] })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    },
  })

  return (
    <div className="tl-card">
      <h2 className="text-[16px] font-semibold mb-4">📝 Infos de base</h2>
      <form onSubmit={(e) => { e.preventDefault(); update.mutate() }} className="space-y-3">
        <FieldLabel>Titre</FieldLabel>
        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />

        <FieldLabel>Description courte (affichée en card)</FieldLabel>
        <textarea
          value={form.short_description}
          onChange={(e) => setForm({ ...form, short_description: e.target.value })}
          rows={2}
          className={inputCls}
        />

        <FieldLabel>Stack (séparée par virgules)</FieldLabel>
        <input
          value={form.stack}
          onChange={(e) => setForm({ ...form, stack: e.target.value })}
          placeholder="Python, Flask, Docker, Burp Suite"
          className={inputCls}
        />

        <div className="grid grid-cols-3 gap-3">
          <div>
            <FieldLabel>Difficulté (1-5)</FieldLabel>
            <input type="number" min={1} max={5} value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: Number(e.target.value) })} className={inputCls} />
          </div>
          <div>
            <FieldLabel>Durée (h)</FieldLabel>
            <input type="number" value={form.duration_hours} onChange={(e) => setForm({ ...form, duration_hours: Number(e.target.value) })} className={inputCls} />
          </div>
          <div>
            <FieldLabel>Statut</FieldLabel>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'draft' | 'published' })} className={inputCls}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={update.isPending} className="tl-btn-primary btn-lift text-[13px] px-5 py-2">
            {update.isPending ? 'Enregistrement…' : 'Enregistrer'}
          </button>
          {saved && <span className="text-[12px] font-medium" style={{ color: '#10B981' }}>✓ Enregistré</span>}
        </div>
      </form>
    </div>
  )
}

// ═════════════════════════════════════════════════════════
// 2. Contexte pédagogique
// ═════════════════════════════════════════════════════════

function PedagogicalForm({ project }: { project: Project }) {
  const qc = useQueryClient()
  const [form, setForm] = useState({
    full_description: project.full_description || '',
    professional_context: project.professional_context || '',
    learning_objectives: (project.learning_objectives || []).join('\n'),
    success_criteria: (project.success_criteria || []).join('\n'),
    pitfalls: (project.pitfalls || []).join('\n'),
  })
  const [saved, setSaved] = useState(false)

  const splitLines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)

  const update = useMutation({
    mutationFn: () => projectsApi.update(project.id, {
      full_description: form.full_description,
      professional_context: form.professional_context,
      learning_objectives: splitLines(form.learning_objectives),
      success_criteria: splitLines(form.success_criteria),
      pitfalls: splitLines(form.pitfalls),
    } as any),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['project', String(project.id)] })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    },
  })

  return (
    <div className="tl-card">
      <h2 className="text-[16px] font-semibold mb-4">🎓 Contexte pédagogique</h2>
      <form onSubmit={(e) => { e.preventDefault(); update.mutate() }} className="space-y-3">
        <FieldLabel>Description détaillée (markdown OK)</FieldLabel>
        <textarea value={form.full_description} onChange={(e) => setForm({ ...form, full_description: e.target.value })} rows={5} className={inputCls + ' font-mono text-[12px]'} />

        <FieldLabel>Contexte professionnel (scénario business)</FieldLabel>
        <textarea value={form.professional_context} onChange={(e) => setForm({ ...form, professional_context: e.target.value })} rows={3} className={inputCls} />

        <FieldLabel>Objectifs d'apprentissage (1 par ligne)</FieldLabel>
        <textarea value={form.learning_objectives} onChange={(e) => setForm({ ...form, learning_objectives: e.target.value })} rows={4} className={inputCls + ' font-mono text-[12px]'} placeholder="Maîtriser OWASP Top 10&#10;Savoir utiliser Burp Suite…" />

        <FieldLabel>Critères de réussite (1 par ligne)</FieldLabel>
        <textarea value={form.success_criteria} onChange={(e) => setForm({ ...form, success_criteria: e.target.value })} rows={3} className={inputCls + ' font-mono text-[12px]'} />

        <FieldLabel>Pièges à éviter (1 par ligne)</FieldLabel>
        <textarea value={form.pitfalls} onChange={(e) => setForm({ ...form, pitfalls: e.target.value })} rows={3} className={inputCls + ' font-mono text-[12px]'} />

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={update.isPending} className="tl-btn-primary btn-lift text-[13px] px-5 py-2">
            {update.isPending ? 'Enregistrement…' : 'Enregistrer'}
          </button>
          {saved && <span className="text-[12px] font-medium" style={{ color: '#10B981' }}>✓ Enregistré</span>}
        </div>
      </form>
    </div>
  )
}

// ═════════════════════════════════════════════════════════
// 3. Uploads
// ═════════════════════════════════════════════════════════

function UploadsSection({ project }: { project: Project }) {
  return (
    <div className="tl-card space-y-5">
      <h2 className="text-[16px] font-semibold">📦 Ressources & uploads</h2>

      <UploadSingle
        label="🖼️ Image de couverture"
        accept="image/*"
        currentUrl={project.cover_image_url}
        projectId={project.id}
        uploadFn={projectsApi.uploadCover}
        queryKey={['project', String(project.id)]}
      />

      <UploadSingle
        label="🎥 Vidéo démo"
        accept="video/*"
        currentUrl={project.video_demo_url}
        projectId={project.id}
        uploadFn={(id, f) => projectsApi.uploadVideo(id, f).then((r) => ({ video_demo_url: r.video_demo_url }))}
        queryKey={['project', String(project.id)]}
      />

      <UploadSingle
        label="📦 Archive ZIP starter"
        accept=".zip"
        currentUrl={project.zip_starter_url}
        projectId={project.id}
        uploadFn={(id, f) => projectsApi.uploadZip(id, f).then((r) => ({ url: r.zip_starter_url }))}
        queryKey={['project', String(project.id)]}
      />

      <UploadSpecsPdfSection project={project} />
      <ScreenshotsEditor project={project} />
    </div>
  )
}

function UploadSingle({
  label, accept, currentUrl, projectId, uploadFn, queryKey,
}: {
  label: string
  accept: string
  currentUrl?: string | null
  projectId: number
  uploadFn: (id: number, file: File) => Promise<any>
  queryKey: any[]
}) {
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const mut = useMutation({
    mutationFn: (f: File) => uploadFn(projectId, f),
    onSuccess: () => qc.invalidateQueries({ queryKey }),
  })

  return (
    <div className="pt-3 border-t border-border first:border-0 first:pt-0">
      <div className="flex justify-between items-start gap-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-ink-900 mb-1">{label}</p>
          {currentUrl ? (
            <p className="text-[11px] font-mono break-all" style={{ color: '#2563EB' }}>
              ✓ Fichier uploadé : <a href={currentUrl} target="_blank" rel="noreferrer" className="underline">{currentUrl}</a>
            </p>
          ) : (
            <p className="text-[11px] text-ink-400 italic">Aucun fichier uploadé.</p>
          )}
        </div>
        <div className="flex gap-2">
          <input
            ref={fileRef}
            type="file"
            accept={accept}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) mut.mutate(f)
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={mut.isPending}
            className="tl-btn-outline btn-lift text-[12px] px-3 py-1.5 disabled:opacity-50"
          >
            {mut.isPending ? 'Upload…' : currentUrl ? 'Remplacer' : 'Uploader'}
          </button>
        </div>
      </div>
      {mut.isError && <p className="text-[11px] text-red-600 mt-1">Erreur lors de l'upload.</p>}
    </div>
  )
}

function UploadSpecsPdfSection({ project }: { project: Project }) {
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const upload = useMutation({
    mutationFn: (f: File) => projectsApi.uploadSpecsPdf(project.id, f),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['project', String(project.id)] }),
  })
  const del = useMutation({
    mutationFn: () => projectsApi.deleteSpecsPdf(project.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['project', String(project.id)] }),
  })

  return (
    <div className="pt-3 border-t border-border">
      <div className="flex justify-between items-start gap-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-ink-900 mb-1">📘 Cahier des charges PDF (enrichi)</p>
          {project.specs_pdf_url ? (
            <p className="text-[11px]" style={{ color: '#525252' }}>
              ✓ <span className="font-semibold">{project.specs_pdf_name}</span>
              {project.specs_pdf_pages && ` · ${project.specs_pdf_pages} pages`}
              {project.specs_pdf_size && ` · ${(project.specs_pdf_size / 1024 / 1024).toFixed(2)} Mo`}
            </p>
          ) : (
            <p className="text-[11px] text-ink-400 italic">Pas encore uploadé.</p>
          )}
        </div>
        <div className="flex gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) upload.mutate(f)
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={upload.isPending}
            className="tl-btn-outline btn-lift text-[12px] px-3 py-1.5 disabled:opacity-50"
          >
            {upload.isPending ? 'Upload…' : project.specs_pdf_url ? 'Remplacer' : 'Uploader PDF'}
          </button>
          {project.specs_pdf_url && (
            <button
              type="button"
              onClick={() => { if (confirm('Supprimer le PDF ?')) del.mutate() }}
              className="text-[12px] text-red-600 px-3 py-1.5"
            >
              🗑️
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function ScreenshotsEditor({ project }: { project: Project }) {
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const screenshots = project.screenshots || []

  const upload = useMutation({
    mutationFn: (f: File) => projectsApi.uploadScreenshot(project.id, f),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['project', String(project.id)] }),
  })
  const del = useMutation({
    mutationFn: (url: string) => projectsApi.deleteScreenshot(project.id, url),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['project', String(project.id)] }),
  })

  return (
    <div className="pt-3 border-t border-border">
      <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
        <p className="text-[13px] font-semibold text-ink-900">📸 Photos résultat attendu ({screenshots.length}/3)</p>
        {screenshots.length < 3 && (
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) upload.mutate(f)
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={upload.isPending}
              className="tl-btn-outline btn-lift text-[12px] px-3 py-1.5 disabled:opacity-50"
            >
              {upload.isPending ? 'Upload…' : '+ Ajouter une photo'}
            </button>
          </>
        )}
      </div>

      {screenshots.length === 0 ? (
        <p className="text-[11px] text-ink-400 italic">Aucune photo. Ajoute jusqu'à 3 images (JPG/PNG).</p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {screenshots.map((url) => (
            <div key={url} className="relative aspect-[16/10] rounded-lg overflow-hidden border border-border group">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => { if (confirm('Supprimer cette photo ?')) del.mutate(url) }}
                className="absolute top-1 right-1 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-red-600 text-[14px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Supprimer"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ═════════════════════════════════════════════════════════
// 4. Pages explicatives — éditeur markdown avec preview
// ═════════════════════════════════════════════════════════

function ExplanationPagesEditor({
  projectId, pages, onChange,
}: {
  projectId: number
  pages: ExplanationPage[]
  onChange: () => void
}) {
  const [editing, setEditing] = useState<ExplanationPage | null>(null)
  const [creating, setCreating] = useState(false)

  const del = useMutation({
    mutationFn: (pageId: number) => projectsApi.deletePage(projectId, pageId),
    onSuccess: () => onChange(),
  })

  return (
    <div className="tl-card">
      <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
        <h2 className="text-[16px] font-semibold">📖 Pages explicatives ({pages.length})</h2>
        <button onClick={() => setCreating(true)} className="tl-btn-accent btn-lift text-[12px] px-3 py-1.5">
          + Nouvelle page
        </button>
      </div>

      {pages.length === 0 ? (
        <p className="text-[12px] text-ink-400 italic">Aucune page. Ajoute des guides pédagogiques pour aider l'apprenant.</p>
      ) : (
        <div className="space-y-2">
          {pages.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 p-3 rounded bg-gray-50 border border-border">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-ink-900">
                  {p.emoji} {p.title}
                </p>
                <p className="text-[11px] text-ink-500">
                  /{p.slug}
                  {p.reading_time && ` · ${p.reading_time} min`}
                  {p.subtitle && ` · ${p.subtitle}`}
                </p>
              </div>
              <button onClick={() => setEditing(p)} className="tl-btn-outline btn-lift text-[11px] px-2 py-1 shrink-0">
                ✏️ Éditer
              </button>
              <button
                onClick={() => { if (confirm(`Supprimer "${p.title}" ?`)) del.mutate(p.id) }}
                className="text-[11px] text-red-600 shrink-0"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}

      {(editing || creating) && (
        <PageEditorModal
          projectId={projectId}
          page={editing}
          onClose={() => { setEditing(null); setCreating(false) }}
          onSave={() => { onChange(); setEditing(null); setCreating(false) }}
        />
      )}
    </div>
  )
}

function PageEditorModal({
  projectId, page, onClose, onSave,
}: {
  projectId: number
  page: ExplanationPage | null
  onClose: () => void
  onSave: () => void
}) {
  const isNew = !page
  const [form, setForm] = useState({
    title: page?.title || '',
    subtitle: page?.subtitle || '',
    emoji: page?.emoji || '📖',
    reading_time: page?.reading_time?.toString() || '',
    cover_image_url: page?.cover_image_url || '',
    content: page?.content || '# Titre\n\nContenu markdown…',
  })
  const [tab, setTab] = useState<'edit' | 'preview'>('edit')

  const save = useMutation({
    mutationFn: async () => {
      // Si la page est nouvelle ou le contenu n'est pas chargé, fetch pour édition
      let fullContent = form.content
      if (!isNew && !page?.content && page?.slug) {
        const full = await projectsApi.getPage(projectId, page.slug)
        fullContent = form.content || full.content || ''
      }
      const data = {
        title: form.title.trim(),
        subtitle: form.subtitle.trim() || null,
        emoji: form.emoji.trim() || '📖',
        reading_time: form.reading_time ? Number(form.reading_time) : null,
        cover_image_url: form.cover_image_url.trim() || null,
        content: fullContent,
      } as any
      if (isNew) return projectsApi.createPage(projectId, data)
      return projectsApi.updatePage(projectId, page!.id, data)
    },
    onSuccess: () => onSave(),
  })

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-card max-w-5xl w-full max-h-[92vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex justify-between items-center">
          <h3 className="text-[18px] font-semibold">{isNew ? '+ Nouvelle page' : '✏️ Éditer page'}</h3>
          <button onClick={onClose} className="text-[20px] text-ink-500">✕</button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto space-y-3">
          <div className="grid grid-cols-[80px_1fr] gap-3">
            <div>
              <FieldLabel>Emoji</FieldLabel>
              <input value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })} maxLength={4} className={inputCls + ' text-center text-[18px]'} />
            </div>
            <div>
              <FieldLabel>Titre</FieldLabel>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} placeholder="Ex : Comprendre OWASP Top 10" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Sous-titre</FieldLabel>
              <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className={inputCls} />
            </div>
            <div>
              <FieldLabel>Temps de lecture (min)</FieldLabel>
              <input type="number" value={form.reading_time} onChange={(e) => setForm({ ...form, reading_time: e.target.value })} className={inputCls} placeholder="5" />
            </div>
          </div>

          <div>
            <FieldLabel>URL image de couverture (optionnel)</FieldLabel>
            <input value={form.cover_image_url} onChange={(e) => setForm({ ...form, cover_image_url: e.target.value })} className={inputCls} placeholder="https://…" />
          </div>

          <div className="border border-border rounded-lg overflow-hidden">
            <div className="flex gap-0 border-b border-border bg-gray-50">
              {(['edit', 'preview'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`text-[12px] px-4 py-2 font-medium ${tab === t ? 'bg-white text-ink-900 border-b-2 border-accent' : 'text-ink-500 hover:bg-gray-100'}`}
                >
                  {t === 'edit' ? '✏️ Édition markdown' : '👁️ Prévisualisation'}
                </button>
              ))}
            </div>
            {tab === 'edit' ? (
              <textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={18}
                className="w-full px-3 py-2 text-[13px] font-mono focus:outline-none resize-none"
                placeholder="# Titre\n\nContenu markdown avec **gras**, [liens](...), listes, tables, code```..."
              />
            ) : (
              <div className="p-4 prose-markdown max-h-[400px] overflow-y-auto bg-white">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                  {form.content || ''}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </div>

        <div className="p-5 border-t border-border flex gap-2 justify-end">
          <button type="button" onClick={onClose} className="tl-btn-outline btn-lift text-[13px]">Annuler</button>
          <button
            onClick={() => {
              if (!form.title.trim() || form.title.trim().length < 3) return alert('Titre : min 3 caractères')
              if (!form.content.trim() || form.content.trim().length < 10) return alert('Contenu : min 10 caractères')
              save.mutate()
            }}
            disabled={save.isPending}
            className="tl-btn-primary btn-lift text-[13px] disabled:opacity-50"
          >
            {save.isPending ? 'Enregistrement…' : (isNew ? 'Créer la page' : 'Enregistrer')}
          </button>
        </div>

        <style>{`
          .prose-markdown h1 { font-size: 22px; font-weight: 600; margin: 16px 0 8px; }
          .prose-markdown h2 { font-size: 18px; font-weight: 600; margin: 14px 0 6px; }
          .prose-markdown p { margin: 8px 0; }
          .prose-markdown ul, .prose-markdown ol { padding-left: 22px; margin: 8px 0; }
          .prose-markdown code:not(pre code) { background: #F3F4F6; padding: 1px 5px; border-radius: 3px; font-size: 12px; }
          .prose-markdown pre { background: #F8F9FA; border: 1px solid #E5E7EB; border-radius: 6px; padding: 10px; font-size: 12px; overflow-x: auto; }
          .prose-markdown a { color: #2563EB; }
          .prose-markdown table { border-collapse: collapse; }
          .prose-markdown th, .prose-markdown td { border: 1px solid #E5E7EB; padding: 6px 10px; font-size: 13px; }
        `}</style>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════
// Delete
// ═════════════════════════════════════════════════════════

function DeleteButton({ projectId, domainSlug }: { projectId: number; domainSlug?: string }) {
  const del = useMutation({
    mutationFn: () => projectsApi.delete(projectId),
    onSuccess: () => {
      window.location.href = domainSlug ? `/admin/content/${domainSlug}` : '/admin/content'
    },
  })
  return (
    <button
      onClick={() => { if (confirm('Supprimer DÉFINITIVEMENT ce projet ?')) del.mutate() }}
      disabled={del.isPending}
      className="text-[12px] text-red-600 border border-red-200 hover:bg-red-50 px-4 py-2 rounded-lg font-medium disabled:opacity-50"
    >
      🗑️ Supprimer le projet
    </button>
  )
}

// ═════════════════════════════════════════════════════════
// Helpers
// ═════════════════════════════════════════════════════════

const inputCls = 'w-full px-3 py-2 text-[13px] border border-border rounded-lg bg-white focus:outline-none focus:border-accent'

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-1">{children}</label>
}

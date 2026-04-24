import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { guidesApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'
import type { Guide, GuideCategory } from '@/types'

type FormState = {
  id?: number
  category: GuideCategory
  title: string
  subtitle: string
  emoji: string
  content: string
  reading_time: number | ''
  tags: string
  position: number | ''
}

const EMPTY: FormState = {
  category: 'prompts',
  title: '',
  subtitle: '',
  emoji: '',
  content: '',
  reading_time: '',
  tags: '',
  position: '',
}

const CAT_META: Record<GuideCategory, { label: string; emoji: string; color: string }> = {
  prompts: { label: 'Prompts IA', emoji: '🤖', color: '#2563EB' },
  rapports: { label: 'Rapports', emoji: '📝', color: '#059669' },
  cv: { label: 'CV', emoji: '📄', color: '#DC2626' },
}

export default function AdminGuides() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState<GuideCategory | 'all'>('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<FormState | null>(null)

  const { data: guides, isLoading } = useQuery({
    queryKey: ['guides', 'admin', filter],
    queryFn: () => guidesApi.list(filter === 'all' ? undefined : filter),
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return guides || []
    return (guides || []).filter((g) =>
      g.title.toLowerCase().includes(q) ||
      (g.subtitle || '').toLowerCase().includes(q)
    )
  }, [guides, search])

  const createMut = useMutation({
    mutationFn: (data: Partial<Guide>) => guidesApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['guides'] })
      setEditing(null)
    },
  })
  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Guide> }) => guidesApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['guides'] })
      setEditing(null)
    },
  })
  const deleteMut = useMutation({
    mutationFn: (id: number) => guidesApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guides'] }),
  })

  const openNew = () => setEditing({ ...EMPTY })
  const openEdit = (g: Guide) => setEditing({
    id: g.id,
    category: g.category,
    title: g.title,
    subtitle: g.subtitle || '',
    emoji: g.emoji || '',
    content: g.content || '',
    reading_time: g.reading_time ?? '',
    tags: (g.tags || []).join(', '),
    position: g.position ?? '',
  })

  const loadFullGuide = async (g: Guide) => {
    const full = await guidesApi.get(g.slug)
    openEdit(full)
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    const payload: Partial<Guide> = {
      category: editing.category,
      title: editing.title.trim(),
      subtitle: editing.subtitle.trim() || null,
      emoji: editing.emoji.trim() || null,
      content: editing.content,
      reading_time: editing.reading_time === '' ? null : Number(editing.reading_time),
      tags: editing.tags ? editing.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      position: editing.position === '' ? undefined : Number(editing.position),
    }
    if (editing.id) {
      updateMut.mutate({ id: editing.id, data: payload })
    } else {
      createMut.mutate(payload)
    }
  }

  const onDelete = (g: Guide) => {
    if (!confirm(`Supprimer le guide « ${g.title} » ? Cette action est irréversible.`)) return
    deleteMut.mutate(g.id)
  }

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
          <div>
            <h1 className="text-[22px] font-semibold mb-1">📚 Gestion des guides</h1>
            <p className="text-[13px] text-ink-500">
              Prompts IA, rapports et modèles de CV — accessibles à tous les abonnés.
            </p>
          </div>
          <button onClick={openNew} className="tl-btn-primary btn-lift text-[13px] px-5 py-2">
            + Nouveau guide
          </button>
        </div>

        <div className="flex items-center gap-2 mb-4 flex-wrap">
          {(['all', 'prompts', 'rapports', 'cv'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="text-[12px] font-medium px-3 py-1.5 rounded-md border transition"
              style={{
                borderColor: filter === f ? '#0A0A0A' : '#E5E7EB',
                background: filter === f ? '#0A0A0A' : '#FFFFFF',
                color: filter === f ? '#FFFFFF' : '#525252',
              }}
            >
              {f === 'all' ? 'Tous' : `${CAT_META[f].emoji} ${CAT_META[f].label}`}
            </button>
          ))}
          <input
            type="text"
            placeholder="Rechercher…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="tl-input text-[13px] ml-auto"
            style={{ minWidth: 260 }}
          />
        </div>

        {isLoading ? <Loading /> : (
          <div className="tl-card overflow-x-auto p-0">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-ink-500 border-b border-border text-[11px] uppercase tracking-wider">
                  <th className="text-left py-3 px-4 font-semibold">Catégorie</th>
                  <th className="text-left py-3 px-4 font-semibold">Titre</th>
                  <th className="text-left py-3 px-4 font-semibold">Tags</th>
                  <th className="text-left py-3 px-4 font-semibold">Temps</th>
                  <th className="text-left py-3 px-4 font-semibold">Pos.</th>
                  <th className="text-right py-3 px-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-ink-500">
                      Aucun guide pour l'instant. Clique sur « + Nouveau guide » pour commencer.
                    </td>
                  </tr>
                )}
                {filtered.map((g) => {
                  const m = CAT_META[g.category]
                  return (
                    <tr key={g.id} className="border-b border-border hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <span
                          className="text-[11px] font-semibold px-2 py-0.5 rounded-md"
                          style={{ background: `${m.color}15`, color: m.color }}
                        >
                          {m.emoji} {m.label}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-start gap-2">
                          {g.emoji && <span>{g.emoji}</span>}
                          <div>
                            <p className="font-medium text-ink-900">{g.title}</p>
                            {g.subtitle && (
                              <p className="text-[11px] mt-0.5" style={{ color: '#737373' }}>{g.subtitle}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-ink-500 text-[12px]">
                        {(g.tags || []).slice(0, 2).join(' · ') || '—'}
                      </td>
                      <td className="py-3 px-4 text-ink-500">{g.reading_time ? `${g.reading_time} min` : '—'}</td>
                      <td className="py-3 px-4 text-ink-500">{g.position}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => loadFullGuide(g)}
                          className="text-[12px] text-ink-900 hover:underline mr-3"
                        >
                          Modifier
                        </button>
                        <button
                          onClick={() => onDelete(g)}
                          className="text-[12px] text-red-600 hover:underline"
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="bg-white rounded-xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form onSubmit={onSubmit} className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-[18px] font-semibold">
                  {editing.id ? '✏️ Modifier le guide' : '➕ Nouveau guide'}
                </h2>
                <button type="button" onClick={() => setEditing(null)} className="text-ink-500 text-[20px] hover:text-ink-900">×</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 block mb-1.5">Catégorie *</label>
                  <select
                    required
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value as GuideCategory })}
                    className="tl-input text-[13px] w-full"
                  >
                    <option value="prompts">🤖 Prompts IA</option>
                    <option value="rapports">📝 Rapports</option>
                    <option value="cv">📄 CV</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 block mb-1.5">Emoji</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={editing.emoji}
                    onChange={(e) => setEditing({ ...editing, emoji: e.target.value })}
                    placeholder="💡"
                    className="tl-input text-[13px] w-full"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 block mb-1.5">Position</label>
                  <input
                    type="number"
                    min={1}
                    value={editing.position}
                    onChange={(e) => setEditing({ ...editing, position: e.target.value === '' ? '' : Number(e.target.value) })}
                    placeholder="auto"
                    className="tl-input text-[13px] w-full"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 block mb-1.5">Titre *</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="Ex: Prompt pour générer des tests unitaires"
                  className="tl-input text-[14px] w-full"
                />
              </div>

              <div className="mb-3">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 block mb-1.5">Sous-titre</label>
                <input
                  type="text"
                  maxLength={400}
                  value={editing.subtitle}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  placeholder="Courte description affichée sous le titre"
                  className="tl-input text-[13px] w-full"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 block mb-1.5">Temps de lecture (min)</label>
                  <input
                    type="number"
                    min={1}
                    value={editing.reading_time}
                    onChange={(e) => setEditing({ ...editing, reading_time: e.target.value === '' ? '' : Number(e.target.value) })}
                    placeholder="5"
                    className="tl-input text-[13px] w-full"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 block mb-1.5">Tags (virgules)</label>
                  <input
                    type="text"
                    value={editing.tags}
                    onChange={(e) => setEditing({ ...editing, tags: e.target.value })}
                    placeholder="python, fastapi, debug"
                    className="tl-input text-[13px] w-full"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 block mb-1.5">
                  Contenu (Markdown) * <span className="text-ink-400 font-normal normal-case"> — supporte GFM, tableaux, code blocks, etc.</span>
                </label>
                <textarea
                  required
                  minLength={10}
                  value={editing.content}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  className="tl-input text-[13px] w-full font-mono"
                  rows={20}
                  placeholder={`# Titre\n\nContenu du guide en Markdown…\n\n## Sous-section\n\n\`\`\`python\nprint("code")\n\`\`\``}
                />
                <p className="text-[11px] text-ink-500 mt-1">
                  {editing.content.length} caractères · {editing.content.split(/\s+/).filter(Boolean).length} mots
                </p>
              </div>

              {(createMut.isError || updateMut.isError) && (
                <div className="mb-3 p-3 rounded-md bg-red-50 border border-red-200 text-[12px] text-red-800">
                  Erreur lors de la sauvegarde. Vérifie les champs obligatoires.
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="text-[13px] text-ink-500 hover:text-ink-900 px-4 py-2"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={createMut.isPending || updateMut.isPending}
                  className="tl-btn-primary btn-lift text-[13px] px-5 py-2"
                >
                  {createMut.isPending || updateMut.isPending ? 'Enregistrement…' : editing.id ? 'Enregistrer' : 'Créer le guide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

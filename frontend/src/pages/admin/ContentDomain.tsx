import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { domainsApi, phasesApi, projectsApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'
import type { Phase, Certification, YoutubeChannel, Lab } from '@/types'

export default function ContentDomain() {
  const { slug } = useParams<{ slug: string }>()
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['domain', slug],
    queryFn: () => domainsApi.get(slug!),
    enabled: !!slug,
  })

  const [expandedPhase, setExpandedPhase] = useState<number | null>(null)
  const [editingPhase, setEditingPhase] = useState<Phase | null>(null)
  const [creatingProjectPhaseId, setCreatingProjectPhaseId] = useState<number | null>(null)

  const domain = data?.domain
  const phases = data?.phases || []

  const updatePhase = useMutation({
    mutationFn: (p: Partial<Phase> & { id: number }) => phasesApi.update(p.id, p),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['domain', slug] })
      setEditingPhase(null)
    },
  })

  const createProject = useMutation({
    mutationFn: (data: any) => projectsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['domain', slug] })
      setCreatingProjectPhaseId(null)
    },
  })

  if (isLoading) return <div className="min-h-screen bg-bg"><DashboardHeader /><Loading /></div>
  if (!domain) return <div className="min-h-screen bg-bg"><DashboardHeader /><div className="p-12">Domaine introuvable</div></div>

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-6xl mx-auto">
        <Link to="/admin/content" className="text-[13px] text-ink-500 hover:text-ink-900">← Retour aux domaines</Link>

        <div className="tl-card mt-4 mb-6 flex items-center gap-4">
          <div className="text-[56px]">{domain.icon}</div>
          <div className="flex-1">
            <h1 className="text-[24px] font-semibold text-ink-900">{domain.name}</h1>
            <p className="text-[13px] text-ink-500 mt-1">
              {domain.stack} · Superviseur : {domain.supervisor_name || 'À recruter'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[12px] text-ink-500">
              {phases.length} phases · {phases.reduce((acc, p) => acc + (p.projects_count || 0), 0)} projets
            </p>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md mt-1 inline-block ${
                domain.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {domain.status === 'active' ? 'ACTIF' : 'RECRUTEMENT'}
            </span>
          </div>
        </div>

        <div className="flex justify-between items-center mb-4">
          <h2 className="text-[18px] font-semibold">📚 Phases ({phases.length})</h2>
        </div>

        <div className="space-y-3">
          {phases.sort((a, b) => a.position - b.position).map((phase) => (
            <div key={phase.id} className="tl-card">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="text-[32px]">{phase.emoji || '📂'}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-semibold text-ink-900">
                    Phase {phase.position} {phase.title ? `· ${phase.title}` : <span className="text-ink-400 italic">(sans titre)</span>}
                  </p>
                  {phase.subtitle && <p className="text-[12px] text-ink-500 mt-0.5">{phase.subtitle}</p>}
                  <p className="text-[11px] text-ink-400 mt-1">
                    {phase.duration_hours ? `${phase.duration_hours}h · ` : ''}
                    {phase.projects_count || 0} projets · Statut: {phase.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setExpandedPhase(expandedPhase === phase.id ? null : phase.id)}
                    className="tl-btn-outline btn-lift text-[12px] px-3 py-1.5"
                  >
                    {expandedPhase === phase.id ? 'Fermer' : 'Voir projets'}
                  </button>
                  <button
                    onClick={() => setEditingPhase(phase)}
                    className="tl-btn-outline btn-lift text-[12px] px-3 py-1.5"
                  >
                    ✏️ Éditer
                  </button>
                </div>
              </div>

              {expandedPhase === phase.id && (
                <>
                  <PhaseProjects
                    phaseId={phase.id}
                    onCreateProject={() => setCreatingProjectPhaseId(phase.id)}
                  />
                  <PhaseResources phaseId={phase.id} />
                </>
              )}
            </div>
          ))}
        </div>

        {/* Modal édition phase */}
        {editingPhase && (
          <PhaseModal
            phase={editingPhase}
            onClose={() => setEditingPhase(null)}
            onSave={(data) => updatePhase.mutate({ ...data, id: editingPhase.id })}
            isPending={updatePhase.isPending}
          />
        )}

        {/* Modal création projet */}
        {creatingProjectPhaseId && (
          <ProjectCreateModal
            phaseId={creatingProjectPhaseId}
            onClose={() => setCreatingProjectPhaseId(null)}
            onSave={(data) => createProject.mutate({ ...data, phase_id: creatingProjectPhaseId })}
            isPending={createProject.isPending}
          />
        )}
      </section>
    </div>
  )
}

// ═════ Sous-composant : projets d'une phase ═════

function PhaseProjects({ phaseId, onCreateProject }: { phaseId: number; onCreateProject: () => void }) {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['phase', phaseId],
    queryFn: () => phasesApi.get(phaseId),
  })

  const deleteProject = useMutation({
    mutationFn: (id: number) => projectsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['phase', phaseId] }),
  })

  const projects = data?.projects || []

  return (
    <div className="mt-4 pt-4 border-t border-border">
      <div className="flex justify-between items-center mb-3">
        <p className="text-[12px] font-semibold text-ink-500 uppercase tracking-wider">Projets ({projects.length})</p>
        <button onClick={onCreateProject} className="tl-btn-accent btn-lift text-[12px] px-3 py-1.5">
          + Nouveau projet
        </button>
      </div>

      {isLoading ? (
        <p className="text-[12px] text-ink-400">Chargement…</p>
      ) : projects.length === 0 ? (
        <p className="text-[12px] text-ink-400 italic">Aucun projet. Clique sur "Nouveau projet" pour commencer.</p>
      ) : (
        <div className="space-y-2">
          {projects.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 p-2 rounded bg-gray-50 border border-border">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-ink-900 truncate">{p.title || <span className="italic text-ink-400">(sans titre)</span>}</p>
                <p className="text-[11px] text-ink-500 truncate">
                  {p.short_description || '—'}
                </p>
              </div>
              <span
                className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded shrink-0 ${
                  p.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {p.status}
              </span>
              <Link to={`/admin/projects/${p.id}/edit`} className="tl-btn-outline btn-lift text-[11px] px-2 py-1 shrink-0">
                Éditer
              </Link>
              <button
                onClick={() => {
                  if (confirm(`Supprimer le projet "${p.title}" ?`)) deleteProject.mutate(p.id)
                }}
                className="text-[11px] text-red-600 hover:text-red-700 shrink-0"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ═════ Modal édition phase ═════

function PhaseModal({
  phase, onClose, onSave, isPending,
}: {
  phase: Phase
  onClose: () => void
  onSave: (data: Partial<Phase>) => void
  isPending: boolean
}) {
  const [form, setForm] = useState<{
    title: string; subtitle: string; description: string; emoji: string;
    duration_hours: string; status: 'draft' | 'published';
  }>({
    title: phase.title || '',
    subtitle: phase.subtitle || '',
    description: phase.description || '',
    emoji: phase.emoji || '📂',
    duration_hours: phase.duration_hours?.toString() || '',
    status: (phase.status as 'draft' | 'published') || 'draft',
  })

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-card p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[18px] font-semibold">✏️ Éditer Phase {phase.position}</h3>
          <button onClick={onClose} className="text-[20px] text-ink-500">✕</button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            onSave({
              ...form,
              duration_hours: form.duration_hours ? Number(form.duration_hours) : null,
              status: form.status as 'draft' | 'published',
            } as any)
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-[70px_1fr] gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 mb-1">Emoji</label>
              <input
                type="text"
                value={form.emoji}
                onChange={(e) => setForm({ ...form, emoji: e.target.value })}
                maxLength={4}
                className="w-full border border-border rounded-lg px-3 py-2 text-[18px] text-center"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 mb-1">Titre</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
                placeholder="Ex : Reconnaissance et OSINT"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-ink-500 mb-1">Sous-titre</label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
              placeholder="Ex : Les bases du métier"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-ink-500 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
              placeholder="Ce que l'apprenant va maîtriser dans cette phase…"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 mb-1">Durée (heures)</label>
              <input
                type="number"
                value={form.duration_hours}
                onChange={(e) => setForm({ ...form, duration_hours: e.target.value })}
                className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
                placeholder="Ex : 40"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 mb-1">Statut</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as 'draft' | 'published' })}
                className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
              >
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-3">
            <button type="button" onClick={onClose} className="tl-btn-outline btn-lift flex-1 text-[13px]">Annuler</button>
            <button type="submit" disabled={isPending} className="tl-btn-primary btn-lift flex-1 text-[13px] disabled:opacity-50">
              {isPending ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ═════ Modal création projet (basique — édition complète via /edit) ═════

function ProjectCreateModal({
  phaseId: _phaseId, onClose, onSave, isPending,
}: {
  phaseId: number
  onClose: () => void
  onSave: (data: any) => void
  isPending: boolean
}) {
  const [form, setForm] = useState({
    title: '',
    short_description: '',
    difficulty: 3,
    duration_hours: 20,
    status: 'draft',
  })

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-card p-6 max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[18px] font-semibold">+ Nouveau projet</h3>
          <button onClick={onClose} className="text-[20px] text-ink-500">✕</button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!form.title.trim()) return
            onSave({ ...form, status: form.status as 'draft' | 'published', stack: [], learning_objectives: [], methodology_steps: [], success_criteria: [], pitfalls: [], competencies: [] })
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-[11px] font-semibold text-ink-500 mb-1">Titre *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
              placeholder="Ex : Audit de sécurité Web"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-ink-500 mb-1">Description courte</label>
            <textarea
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              rows={3}
              className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 mb-1">Difficulté (1-5)</label>
              <input
                type="number"
                min={1} max={5}
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: Number(e.target.value) })}
                className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 mb-1">Durée (h)</label>
              <input
                type="number"
                value={form.duration_hours}
                onChange={(e) => setForm({ ...form, duration_hours: Number(e.target.value) })}
                className="w-full border border-border rounded-lg px-3 py-2 text-[13px]"
              />
            </div>
          </div>
          <p className="text-[11px] text-ink-500">
            💡 Après création, tu pourras ajouter : description détaillée, stack, uploads (vidéo, PDF, images), pages explicatives.
          </p>

          <div className="flex gap-2 pt-3">
            <button type="button" onClick={onClose} className="tl-btn-outline btn-lift flex-1 text-[13px]">Annuler</button>
            <button type="submit" disabled={isPending} className="tl-btn-primary btn-lift flex-1 text-[13px] disabled:opacity-50">
              {isPending ? 'Création…' : 'Créer le projet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════
// Sous-composant : gestion certifs + YouTube + labs par phase
// ═════════════════════════════════════════════════════════

function PhaseResources({ phaseId }: { phaseId: number }) {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['phase', phaseId],
    queryFn: () => phasesApi.get(phaseId),
  })

  const certs = (data?.certifications || []) as Certification[]
  const ytubes = (data?.youtube_channels || []) as YoutubeChannel[]
  const labsList = (data?.labs || []) as Lab[]

  // Mutations add/delete pour chaque ressource
  const addCert = useMutation({
    mutationFn: (d: Partial<Certification>) => phasesApi.addCertification(phaseId, d),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['phase', phaseId] }),
  })
  const delCert = useMutation({
    mutationFn: (id: number) => phasesApi.deleteCertification(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['phase', phaseId] }),
  })
  const addYT = useMutation({
    mutationFn: (d: Partial<YoutubeChannel>) => phasesApi.addYoutube(phaseId, d),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['phase', phaseId] }),
  })
  const delYT = useMutation({
    mutationFn: (id: number) => phasesApi.deleteYoutube(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['phase', phaseId] }),
  })
  const addLab = useMutation({
    mutationFn: (d: Partial<Lab>) => phasesApi.addLab(phaseId, d),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['phase', phaseId] }),
  })
  const delLab = useMutation({
    mutationFn: (id: number) => phasesApi.deleteLab(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['phase', phaseId] }),
  })

  return (
    <div className="mt-4 pt-4 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Certifs */}
      <ResourceBlock
        title={`🎓 Certifications (${certs.length})`}
        items={certs}
        renderItem={(c) => (
          <>
            <p className="text-[12px] font-medium">{c.name}</p>
            {c.organism && <p className="text-[10px] text-ink-500">{c.organism} · {c.is_free ? 'Gratuit' : 'Payant'}</p>}
          </>
        )}
        onDelete={(id) => delCert.mutate(id)}
        onAdd={(v) => addCert.mutate(v as any)}
        fields={[
          { key: 'name', label: 'Nom *', required: true },
          { key: 'organism', label: 'Organisme' },
          { key: 'url', label: 'URL' },
          { key: 'is_free', label: 'Gratuit', type: 'checkbox' },
        ]}
      />

      {/* YouTube */}
      <ResourceBlock
        title={`📺 YouTube (${ytubes.length})`}
        items={ytubes}
        renderItem={(y) => (
          <>
            <p className="text-[12px] font-medium">{y.name}</p>
            {y.url && <p className="text-[10px] text-ink-500 truncate">{y.url}</p>}
          </>
        )}
        onDelete={(id) => delYT.mutate(id)}
        onAdd={(v) => addYT.mutate(v as any)}
        fields={[
          { key: 'name', label: 'Nom chaîne *', required: true },
          { key: 'url', label: 'URL' },
          { key: 'description', label: 'Description' },
        ]}
      />

      {/* Labs */}
      <ResourceBlock
        title={`🧪 Labs (${labsList.length})`}
        items={labsList}
        renderItem={(l) => (
          <>
            <p className="text-[12px] font-medium">{l.name}</p>
            {l.url && <p className="text-[10px] text-ink-500 truncate">{l.url}</p>}
            {l.pricing && <p className="text-[10px] text-ink-400">{l.pricing}</p>}
          </>
        )}
        onDelete={(id) => delLab.mutate(id)}
        onAdd={(v) => addLab.mutate(v as any)}
        fields={[
          { key: 'name', label: 'Nom *', required: true },
          { key: 'url', label: 'URL' },
          { key: 'description', label: 'Description' },
          { key: 'is_free', label: 'Gratuit', type: 'checkbox' },
        ]}
      />
    </div>
  )
}

function ResourceBlock<T extends { id: number }>({
  title, items, renderItem, onDelete, onAdd, fields,
}: {
  title: string
  items: T[]
  renderItem: (item: T) => React.ReactNode
  onDelete: (id: number) => void
  onAdd: (values: Record<string, any>) => void
  fields: { key: string; label: string; required?: boolean; type?: string }[]
}) {
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState<Record<string, any>>({})

  return (
    <div className="tl-card p-3" style={{ borderColor: '#E5E7EB' }}>
      <div className="flex justify-between items-center mb-2">
        <p className="text-[12px] font-semibold text-ink-500 uppercase tracking-wider">{title}</p>
        <button
          onClick={() => { setAdding(!adding); setForm({}) }}
          className="text-[11px] bg-accent-soft text-accent px-2 py-0.5 rounded-md font-medium"
        >
          {adding ? 'Annuler' : '+ Ajouter'}
        </button>
      </div>

      {adding && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const required = fields.filter((f) => f.required)
            for (const f of required) {
              if (!form[f.key]) return alert(`${f.label} requis`)
            }
            onAdd(form)
            setAdding(false)
            setForm({})
          }}
          className="space-y-2 mb-3 p-2 bg-gray-50 rounded-lg"
        >
          {fields.map((f) => (
            <div key={f.key}>
              {f.type === 'checkbox' ? (
                <label className="flex items-center gap-2 text-[11px]">
                  <input
                    type="checkbox"
                    checked={!!form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })}
                  />
                  {f.label}
                </label>
              ) : (
                <input
                  type="text"
                  placeholder={f.label}
                  value={form[f.key] || ''}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  required={f.required}
                  className="w-full border border-border rounded px-2 py-1 text-[11px]"
                />
              )}
            </div>
          ))}
          <button type="submit" className="tl-btn-primary btn-lift text-[11px] px-3 py-1 w-full">Enregistrer</button>
        </form>
      )}

      {items.length === 0 ? (
        <p className="text-[11px] text-ink-400 italic">Vide</p>
      ) : (
        <div className="space-y-1.5 max-h-40 overflow-y-auto">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between items-start gap-2 p-1.5 rounded bg-gray-50 text-[11px]">
              <div className="flex-1 min-w-0">{renderItem(item)}</div>
              <button
                onClick={() => { if (confirm('Supprimer ?')) onDelete(item.id) }}
                className="text-red-600 text-[12px] shrink-0"
                title="Supprimer"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

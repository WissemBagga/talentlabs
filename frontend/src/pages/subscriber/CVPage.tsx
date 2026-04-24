import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cvApi, guidesApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'

export default function CVPage() {
  const qc = useQueryClient()
  const [file, setFile] = useState<File | null>(null)
  const [desc, setDesc] = useState('')
  const [err, setErr] = useState('')

  const { data: cvs } = useQuery({ queryKey: ['cv', 'mine'], queryFn: cvApi.mine })
  const { data: examples } = useQuery({ queryKey: ['cv', 'examples'], queryFn: cvApi.examples })
  const { data: guides } = useQuery({ queryKey: ['guides', 'cv'], queryFn: () => guidesApi.list('cv') })

  const upload = useMutation({
    mutationFn: () => cvApi.upload(file!, desc),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cv', 'mine'] })
      setFile(null); setDesc('')
    },
    onError: (e: any) => setErr(e.response?.data?.error || 'Erreur upload'),
  })

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-5xl mx-auto">
        <h1 className="text-[22px] font-semibold text-ink-900 mb-2">Mon CV & carrière</h1>
        <p className="text-[14px] text-ink-500 mb-8">Inspire-toi des CV des Superviseurs puis fais relire le tien.</p>

        {/* Section Guides dynamiques — catégorie "cv" */}
        <h2 className="text-[16px] font-semibold mb-3">📖 Comment faire un CV professionnel</h2>
        <div className="mb-10">
          {!guides ? <Loading /> : guides.length === 0 ? (
            <div className="tl-card bg-[#FAFAFA]">
              <p className="text-[13px] text-ink-500 leading-[1.6]">
                Les superviseurs n'ont pas encore publié de guides pour rédiger un CV.
                Reviens plus tard ou contacte ton superviseur.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {guides.map((g) => (
                <Link
                  key={g.id}
                  to={`/dashboard/guides/cv/${g.slug}`}
                  className="tl-card tl-card-hover no-underline text-inherit block"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="w-11 h-11 rounded-lg flex items-center justify-center text-[22px] flex-shrink-0"
                      style={{ background: '#DC262615' }}
                    >
                      {g.emoji || '📄'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[15px] font-semibold text-ink-900 mb-1 leading-[1.3]">{g.title}</h3>
                      {g.subtitle && (
                        <p className="text-[12px] leading-[1.55]" style={{ color: '#525252' }}>{g.subtitle}</p>
                      )}
                      <div className="flex items-center gap-3 mt-2 text-[11px]" style={{ color: '#737373' }}>
                        {g.reading_time && <span>⏱ {g.reading_time} min</span>}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <h2 className="text-[16px] font-semibold mb-3">Exemples de CV professionnels</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-10">
          {(examples || []).map((e: any) => (
            <div key={e.id} className="tl-card">
              <div className="flex gap-3 items-center mb-3">
                <div className="w-11 h-11 bg-accent-soft text-accent rounded-full flex items-center justify-center font-semibold text-[14px]">
                  {(e.full_name || '??').split(' ').map((s: string) => s[0]).join('').slice(0,2)}
                </div>
                <div>
                  <p className="text-[14px] font-semibold">{e.full_name}</p>
                  <p className="text-[12px] text-ink-500">{e.main_domain?.name || '—'}</p>
                </div>
              </div>
              {e.example_cv_description && <p className="text-[12px] text-ink-500 leading-[1.5] mb-3">{e.example_cv_description}</p>}
              {e.example_cv_url && <a href={e.example_cv_url} target="_blank" rel="noreferrer" className="tl-btn-accent inline-block text-[12px] px-3 py-1.5">Consulter le CV</a>}
            </div>
          ))}
          {(!examples || examples.length === 0) && <p className="text-[12px] text-ink-400 italic">Les Superviseurs n'ont pas encore partagé leurs CV exemples.</p>}
        </div>

        <h2 className="text-[16px] font-semibold mb-3">Uploader mon CV (feedback sous 72h)</h2>
        <div className="tl-card mb-8">
          <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} className="mb-3 block" />
          <textarea placeholder="Description (optionnel) : poste visé, secteur..." value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} className="w-full border border-border rounded-lg px-3 py-2 text-[14px] mb-3" />
          {err && <p className="text-[12px] text-red-600 mb-2">{err}</p>}
          <button onClick={() => upload.mutate()} disabled={!file || upload.isPending} className="tl-btn-primary">
            {upload.isPending ? 'Upload…' : 'Envoyer mon CV'}
          </button>
        </div>

        <h2 className="text-[16px] font-semibold mb-3">Mes uploads</h2>
        {!cvs ? <Loading /> : cvs.length === 0 ? (
          <p className="text-[13px] text-ink-400 italic">Aucun CV envoyé pour le moment.</p>
        ) : (
          <div className="space-y-3">
            {cvs.map((c) => (
              <div key={c.id} className="tl-card">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-[14px] font-semibold">{c.original_filename}</p>
                  <span className={`text-[11px] px-2 py-0.5 rounded-md ${c.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                    {c.status === 'completed' ? 'Feedback reçu' : 'En attente'}
                  </span>
                </div>
                {c.feedback_text ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mt-2">
                    <p className="text-[11px] text-green-700 font-semibold uppercase mb-1">Feedback du Superviseur</p>
                    <p className="text-[13px] text-green-900 leading-[1.6] whitespace-pre-line">{c.feedback_text}</p>
                  </div>
                ) : (
                  <p className="text-[12px] text-ink-400">Feedback attendu avant {new Date(c.deadline).toLocaleString('fr-FR')}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

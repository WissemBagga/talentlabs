import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { reportsApi, guidesApi } from '@/api/endpoints'
import DashboardHeader from '@/components/layout/DashboardHeader'
import { Loading } from '@/components/ui/Loading'
import type { UserReport } from '@/types'

export default function ReportsPage() {
  const qc = useQueryClient()
  const [file, setFile] = useState<File | null>(null)
  const [desc, setDesc] = useState('')
  const [reportType, setReportType] = useState<UserReport['report_type']>('pfe')
  const [err, setErr] = useState('')

  const { data: reports } = useQuery({ queryKey: ['reports', 'mine'], queryFn: reportsApi.mine })
  const { data: guides } = useQuery({ queryKey: ['guides', 'rapports'], queryFn: () => guidesApi.list('rapports') })

  const upload = useMutation({
    mutationFn: () => reportsApi.upload(file!, desc, reportType),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reports', 'mine'] })
      setFile(null); setDesc(''); setErr('')
    },
    onError: (e: any) => setErr(e.response?.data?.error || 'Erreur upload'),
  })

  return (
    <div className="min-h-screen bg-bg">
      <DashboardHeader />
      <section className="px-6 py-8 max-w-5xl mx-auto">
        <h1 className="text-[22px] font-semibold text-ink-900 mb-2">Mes rapports (PFE · Stage · Projet)</h1>
        <p className="text-[14px] text-ink-500 mb-8">
          Inspire-toi des modèles de rapports publiés par tes superviseurs, puis fais relire le tien.
        </p>

        {/* Section Guides dynamiques — catégorie "rapports" */}
        <h2 className="text-[16px] font-semibold mb-3">📖 Comment faire un rapport professionnel</h2>
        <div className="mb-10">
          {!guides ? <Loading /> : guides.length === 0 ? (
            <div className="tl-card bg-[#FAFAFA]">
              <p className="text-[13px] text-ink-500 leading-[1.6]">
                Les superviseurs n'ont pas encore publié de guides pour rédiger un rapport.
                Reviens plus tard ou contacte ton superviseur.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {guides.map((g) => (
                <Link
                  key={g.id}
                  to={`/dashboard/guides/rapports/${g.slug}`}
                  className="tl-card tl-card-hover no-underline text-inherit block"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="w-11 h-11 rounded-lg flex items-center justify-center text-[22px] flex-shrink-0"
                      style={{ background: '#05966915' }}
                    >
                      {g.emoji || '📝'}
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

        {/* Upload */}
        <h2 className="text-[16px] font-semibold mb-3">Uploader mon rapport (feedback sous 72h)</h2>
        <div className="tl-card mb-8">
          <div className="mb-3">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 block mb-1.5">Type de rapport</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as UserReport['report_type'])}
              className="w-full border border-border rounded-lg px-3 py-2 text-[14px]"
            >
              <option value="pfe">📘 PFE (Projet de Fin d'Études)</option>
              <option value="stage">📗 Rapport de stage</option>
              <option value="projet">📙 Rapport de projet</option>
              <option value="autre">📄 Autre</option>
            </select>
          </div>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="mb-3 block"
          />
          <textarea
            placeholder="Description (optionnel) : sujet, période, encadrant..."
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={2}
            className="w-full border border-border rounded-lg px-3 py-2 text-[14px] mb-3"
          />
          {err && <p className="text-[12px] text-red-600 mb-2">{err}</p>}
          <button
            onClick={() => upload.mutate()}
            disabled={!file || upload.isPending}
            className="tl-btn-primary"
          >
            {upload.isPending ? 'Upload…' : 'Envoyer mon rapport'}
          </button>
        </div>

        {/* Historique */}
        <h2 className="text-[16px] font-semibold mb-3">Mes uploads</h2>
        {!reports ? <Loading /> : reports.length === 0 ? (
          <p className="text-[13px] text-ink-400 italic">Aucun rapport envoyé pour le moment.</p>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="tl-card">
                <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-accent-soft text-accent">
                      {r.report_type.toUpperCase()}
                    </span>
                    <p className="text-[14px] font-semibold">{r.original_filename}</p>
                  </div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-md ${r.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                    {r.status === 'completed' ? 'Feedback reçu' : 'En attente'}
                  </span>
                </div>
                {r.feedback_text ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mt-2">
                    <p className="text-[11px] text-green-700 font-semibold uppercase mb-1">Feedback du Superviseur</p>
                    <p className="text-[13px] text-green-900 leading-[1.6] whitespace-pre-line">{r.feedback_text}</p>
                  </div>
                ) : (
                  <p className="text-[12px] text-ink-400">Feedback attendu avant {new Date(r.deadline).toLocaleString('fr-FR')}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

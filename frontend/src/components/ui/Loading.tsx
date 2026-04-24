export function Loading({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-12 text-ink-500 text-[14px]">
      {label}
    </div>
  )
}

export function Empty({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="tl-card text-center py-12">
      <p className="text-ink-900 font-semibold mb-1">{title}</p>
      {subtitle && <p className="text-ink-500 text-[13px]">{subtitle}</p>}
    </div>
  )
}

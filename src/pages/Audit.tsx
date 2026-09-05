import { useMemo, useState } from 'react'
import { Satellite, MapPin, ClipboardCheck, TriangleAlert, CircleCheck, Radar } from 'lucide-react'
import { Card, SeverityBadge, Pill, EmptyState } from '@/components/ui'
import { auditLogs, parcelById } from '@/lib/seed'
import { cx, relTime } from '@/lib/format'
import type { AuditType, Severity } from '@/lib/types'

const TYPE_META: Record<AuditType, { label: string; color: string; icon: typeof Satellite }> = {
  satellite: { label: 'Satellite', color: '#a78bfa', icon: Satellite },
  field: { label: 'Field', color: '#38bdf8', icon: MapPin },
  compliance: { label: 'Compliance', color: '#fbbf24', icon: ClipboardCheck },
}
const SEV_RANK: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 }

export default function Audit() {
  const [typeF, setTypeF] = useState<AuditType | 'all'>('all')
  const [openOnly, setOpenOnly] = useState(false)

  const filtered = useMemo(() => {
    return [...auditLogs]
      .filter((a) => (typeF === 'all' || a.type === typeF) && (!openOnly || !a.resolved))
      .sort((a, b) => SEV_RANK[a.severity] - SEV_RANK[b.severity] || +new Date(b.createdAt) - +new Date(a.createdAt))
  }, [typeF, openOnly])

  const unresolved = auditLogs.filter((a) => !a.resolved).length
  const criticalOpen = auditLogs.filter((a) => !a.resolved && (a.severity === 'critical' || a.severity === 'high')).length
  const resolved = auditLogs.filter((a) => a.resolved).length
  const satellite = auditLogs.filter((a) => a.type === 'satellite').length

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Radar className="h-5 w-5" />} value={String(auditLogs.length)} label="Total Findings" color="#38bdf8" />
        <Stat icon={<TriangleAlert className="h-5 w-5" />} value={String(criticalOpen)} label="Open High / Critical" color="#f43f5e" />
        <Stat icon={<Satellite className="h-5 w-5" />} value={String(satellite)} label="Satellite Detections" color="#a78bfa" />
        <Stat icon={<CircleCheck className="h-5 w-5" />} value={String(resolved)} label="Resolved" color="#34d399" />
      </div>

      {/* Encroachment monitor banner */}
      <Card className="relative overflow-hidden p-5">
        <div className="sweep pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative flex flex-wrap items-center gap-4">
          <div className="grid h-11 w-11 place-items-center rounded-xl border border-white/30 bg-white/10 text-neutral-300"><Satellite className="h-5 w-5" /></div>
          <div>
            <div className="text-[13px] font-semibold text-neutral-100">Continuous satellite monitoring active</div>
            <div className="text-[12px] text-mist">Post-handover parcels scanned for encroachment · {unresolved} findings need attention</div>
          </div>
          <div className="ml-auto flex items-center gap-2 text-[11px] font-semibold text-white">
            <span className="h-2 w-2 rounded-full bg-white live-dot" />Stage 12 · live
          </div>
        </div>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => setTypeF('all')} className={cx('rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors', typeF === 'all' ? 'border-brand/40 bg-brand/12 text-neutral-50' : 'border-white/10 bg-white/[0.02] text-mist hover:text-neutral-200')}>All</button>
        {(Object.keys(TYPE_META) as AuditType[]).map((t) => (
          <button key={t} onClick={() => setTypeF(typeF === t ? 'all' : t)} className={cx('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors', typeF === t ? 'border-brand/40 bg-brand/12 text-neutral-50' : 'border-white/10 bg-white/[0.02] text-mist hover:text-neutral-200')}>
            <span className="h-2 w-2 rounded-full" style={{ background: TYPE_META[t].color }} />{TYPE_META[t].label}
          </button>
        ))}
        <div className="mx-1 h-5 w-px bg-white/10" />
        <button onClick={() => setOpenOnly((v) => !v)} className={cx('rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors', openOnly ? 'border-white/40 bg-white/12 text-white' : 'border-white/10 bg-white/[0.02] text-mist hover:text-neutral-200')}>Open only</button>
      </div>

      {/* Timeline */}
      <Card className="p-5">
        <div className="space-y-3">
          {filtered.map((a) => {
            const tm = TYPE_META[a.type]
            const p = parcelById(a.parcelId)
            return (
              <div key={a.id} className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-4">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10" style={{ color: tm.color, background: `${tm.color}18` }}>
                  <tm.icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-semibold text-neutral-100">{tm.label} audit</span>
                    <SeverityBadge severity={a.severity} />
                    {a.resolved ? <Pill className="text-white"><CircleCheck className="h-3 w-3" />Resolved</Pill> : <Pill className="text-white"><TriangleAlert className="h-3 w-3" />Open</Pill>}
                  </div>
                  <div className="mt-1 text-[13px] text-neutral-300">{a.finding}</div>
                  <div className="mt-1 text-[11px] text-mist">Khasra {a.parcelNumber} · {p?.village} · {a.createdBy} · {relTime(a.createdAt)}</div>
                </div>
              </div>
            )
          })}
          {filtered.length === 0 && <EmptyState icon={<Satellite className="h-5 w-5" />} title="No audit findings match" hint="Adjust filters to see satellite and field audits." />}
        </div>
      </Card>
    </div>
  )
}

function Stat({ icon, value, label, color }: { icon: React.ReactNode; value: string; label: string; color: string }) {
  return (
    <Card className="flex items-center gap-3 p-4">
      <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10" style={{ color, background: `${color}18` }}>{icon}</div>
      <div>
        <div className="font-display text-xl font-extrabold tabnum text-neutral-50">{value}</div>
        <div className="text-[11px] text-mist">{label}</div>
      </div>
    </Card>
  )
}

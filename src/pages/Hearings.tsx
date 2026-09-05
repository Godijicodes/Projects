import { useMemo, useState } from 'react'
import { Gavel, CalendarDays, CircleCheck, TriangleAlert, Users, Clock } from 'lucide-react'
import { Card, EmptyState } from '@/components/ui'
import { hearings, parcelById } from '@/lib/seed'
import { cx } from '@/lib/format'
import type { HearingType, HearingOutcome } from '@/lib/types'

const TYPE_META: Record<HearingType, { label: string; color: string }> = {
  objection: { label: 'Objection', color: '#fb923c' },
  valuation: { label: 'Valuation', color: '#38bdf8' },
  final: { label: 'Final', color: '#a78bfa' },
}
const OUTCOME_META: Record<HearingOutcome, { color: string; bg: string }> = {
  scheduled: { color: '#7dd3fc', bg: 'rgba(56,189,248,0.14)' },
  resolved: { color: '#34d399', bg: 'rgba(52,211,153,0.14)' },
  adjourned: { color: '#fbbf24', bg: 'rgba(251,191,36,0.14)' },
  escalated: { color: '#f87171', bg: 'rgba(244,63,94,0.16)' },
}

export default function Hearings() {
  const [typeF, setTypeF] = useState<HearingType | 'all'>('all')
  const now = Date.now()

  const filtered = useMemo(
    () => hearings.filter((h) => typeF === 'all' || h.type === typeF),
    [typeF],
  )
  const upcoming = filtered.filter((h) => new Date(h.date).getTime() >= now).sort((a, b) => +new Date(a.date) - +new Date(b.date))
  const past = filtered.filter((h) => new Date(h.date).getTime() < now).sort((a, b) => +new Date(b.date) - +new Date(a.date))

  const resolved = hearings.filter((h) => h.outcome === 'resolved').length
  const escalated = hearings.filter((h) => h.outcome === 'escalated').length

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Gavel className="h-5 w-5" />} value={String(hearings.length)} label="Total Hearings" color="#a78bfa" />
        <Stat icon={<CalendarDays className="h-5 w-5" />} value={String(hearings.filter((h) => new Date(h.date).getTime() >= now).length)} label="Upcoming" color="#38bdf8" />
        <Stat icon={<CircleCheck className="h-5 w-5" />} value={String(resolved)} label="Resolved" color="#34d399" />
        <Stat icon={<TriangleAlert className="h-5 w-5" />} value={String(escalated)} label="Escalated" color="#f43f5e" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => setTypeF('all')} className={cx('rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors', typeF === 'all' ? 'border-brand/40 bg-brand/12 text-neutral-50' : 'border-white/10 bg-white/[0.02] text-mist hover:text-neutral-200')}>All types</button>
        {(Object.keys(TYPE_META) as HearingType[]).map((t) => (
          <button key={t} onClick={() => setTypeF(typeF === t ? 'all' : t)} className={cx('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors', typeF === t ? 'border-brand/40 bg-brand/12 text-neutral-50' : 'border-white/10 bg-white/[0.02] text-mist hover:text-neutral-200')}>
            <span className="h-2 w-2 rounded-full" style={{ background: TYPE_META[t].color }} />{TYPE_META[t].label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Clock className="h-4 w-4 text-white" />
            <h3 className="font-display text-[15px] font-bold text-neutral-100">Upcoming Schedule</h3>
            <span className="ml-auto text-[11px] text-mist">{upcoming.length}</span>
          </div>
          <div className="space-y-3">
            {upcoming.map((h) => <HearingRow key={h.id} h={h} upcoming />)}
            {upcoming.length === 0 && <EmptyState icon={<CalendarDays className="h-5 w-5" />} title="No upcoming hearings" hint="Newly notified parcels will schedule here." />}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Gavel className="h-4 w-4 text-neutral-300" />
            <h3 className="font-display text-[15px] font-bold text-neutral-100">Recent Proceedings</h3>
            <span className="ml-auto text-[11px] text-mist">{past.length}</span>
          </div>
          <div className="space-y-3">
            {past.map((h) => <HearingRow key={h.id} h={h} />)}
            {past.length === 0 && <EmptyState icon={<Gavel className="h-5 w-5" />} title="No proceedings yet" />}
          </div>
        </Card>
      </div>
    </div>
  )
}

function HearingRow({ h, upcoming }: { h: (typeof hearings)[number]; upcoming?: boolean }) {
  const p = parcelById(h.parcelId)
  const d = new Date(h.date)
  const om = OUTCOME_META[h.outcome]
  return (
    <div className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-3.5">
      <div className={cx('flex w-12 shrink-0 flex-col items-center rounded-lg border py-1.5', upcoming ? 'border-white/30 bg-white/10' : 'border-white/8 bg-white/[0.03]')}>
        <span className="text-[10px] font-semibold uppercase text-mist">{d.toLocaleDateString('en-IN', { month: 'short' })}</span>
        <span className="font-display text-lg font-extrabold leading-none tabnum text-neutral-100">{d.getDate()}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold capitalize text-neutral-100">{h.type} hearing</span>
          <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ color: om.color, background: om.bg }}>{h.outcome}</span>
        </div>
        <div className="mt-0.5 truncate text-[12px] text-mist">Khasra {h.parcelNumber} · {p?.ownerName} · {h.village}</div>
        <div className="mt-1 flex items-center gap-3 text-[11px] text-mist">
          <span className="flex items-center gap-1"><Users className="h-3 w-3" />{h.attendees}</span>
          <span>{h.officer}</span>
        </div>
      </div>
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

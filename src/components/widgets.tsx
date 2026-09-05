import type { ReactNode } from 'react'
import { Check, TriangleAlert } from 'lucide-react'
import { cx } from '@/lib/format'
import type { Stage } from '@/lib/types'
import { Card, STAGE_STATUS_COLOR } from '@/components/ui'

// ── KPI Card ─────────────────────────────────────────────────────────────────
export function KPICard({
  icon,
  label,
  value,
  sub,
  accent = '#2dd4bf',
  trend,
  alert,
}: {
  icon: ReactNode
  label: string
  value: string
  sub?: string
  accent?: string
  trend?: { dir: 'up' | 'down'; value: string; good?: boolean }
  alert?: boolean
}) {
  const c = alert ? '#f43f5e' : accent
  return (
    <Card hover className="relative overflow-hidden p-5">
      <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-20 blur-2xl" style={{ background: c }} />
      <div className="flex items-start justify-between">
        <div
          className="grid h-10 w-10 place-items-center rounded-xl border border-white/10"
          style={{ color: c, background: `${c}22` }}
        >
          {icon}
        </div>
        {trend && (
          <span className={cx('text-[11px] font-semibold tabnum', trend.good ? 'text-emerald-400' : 'text-mist')}>
            {trend.dir === 'up' ? '▲' : '▼'} {trend.value}
          </span>
        )}
      </div>
      <div className="mt-4 font-display text-[26px] font-extrabold leading-none tabnum text-white">{value}</div>
      <div className="mt-1.5 text-[13px] font-medium text-neutral-300">{label}</div>
      {sub && <div className="mt-0.5 text-[11px] text-mist">{sub}</div>}
    </Card>
  )
}

// ── 12-Stage Timeline ────────────────────────────────────────────────────────
export function StageTimeline({ stages, compact }: { stages: Stage[]; compact?: boolean }) {
  return (
    <div className={cx('flex flex-wrap gap-y-4', compact ? 'gap-x-1' : 'gap-x-2')}>
      {stages.map((s, i) => {
        const color = STAGE_STATUS_COLOR[s.status]
        const done = s.status === 'completed'
        const breached = s.status === 'breached'
        const active = s.status === 'in_progress'
        return (
          <div key={s.number} className="flex min-w-0 items-center">
            <div className="flex flex-col items-center gap-1.5" style={{ width: compact ? 26 : 34 }}>
              <div
                className={cx('grid place-items-center rounded-full border text-[10px] font-bold transition-all', compact ? 'h-6 w-6' : 'h-7 w-7')}
                style={{
                  borderColor: color,
                  color: done || breached ? '#000' : color,
                  background: done ? color : breached ? color : active ? 'rgba(255,255,255,0.12)' : 'transparent',
                  boxShadow: active ? `0 0 0 4px rgba(255,255,255,0.1)` : 'none',
                }}
                title={`${s.number}. ${s.name} — ${s.status}`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : breached ? <TriangleAlert className="h-3.5 w-3.5" /> : s.number}
              </div>
              {!compact && (
                <div className="max-w-[54px] text-center text-[9px] leading-tight text-mist truncate" title={s.name}>
                  {s.name.split(' ')[0]}
                </div>
              )}
            </div>
            {i < stages.length - 1 && (
              <div className={cx('h-[2px] rounded-full', compact ? 'w-2' : 'w-4')} style={{ background: done ? '#d4d4d4' : 'rgba(255,255,255,0.14)' }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Recharts custom tooltip ──────────────────────────────────────────────────
export function ChartTooltip({ active, payload, label, unit }: {
  active?: boolean
  payload?: { name?: string; value?: number | string; color?: string; payload?: Record<string, unknown> }[]
  label?: string | number
  unit?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-white/14 bg-neutral-900/95 px-3 py-2 text-xs shadow-xl">
      {label !== undefined && <div className="mb-1 font-semibold text-neutral-200">{label}</div>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-mist">
          {p.color && <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />}
          <span className="text-neutral-300">{p.name}</span>
          <span className="ml-auto font-semibold tabnum text-white">{p.value}{unit ?? ''}</span>
        </div>
      ))}
    </div>
  )
}

export function ChartCard({ title, eyebrow, right, children, className }: {
  title: string
  eyebrow?: string
  right?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <Card className={cx('flex flex-col p-5', className)}>
      <div className="flex items-start justify-between">
        <div>
          {eyebrow && <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist">{eyebrow}</div>}
          <h3 className="font-display text-[15px] font-bold text-white">{title}</h3>
        </div>
        {right}
      </div>
      <div className="mt-4 flex-1">{children}</div>
    </Card>
  )
}

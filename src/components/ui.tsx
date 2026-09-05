import type { ReactNode } from 'react'
import { cx } from '@/lib/format'
import type { ParcelStatus, RiskLevel, StageStatus, PaymentStatus, Severity } from '@/lib/types'

// ── Card ───────────────────────────────────────────────────────────────────
export function Card({
  children,
  className,
  hover,
  as: Tag = 'div',
  ...rest
}: {
  children: ReactNode
  className?: string
  hover?: boolean
  as?: 'div' | 'button' | 'a'
} & Record<string, unknown>) {
  return (
    <Tag className={cx('card', hover && 'card-hover', className)} {...rest}>
      {children}
    </Tag>
  )
}

export function SectionTitle({
  eyebrow,
  title,
  right,
  className,
}: {
  eyebrow?: string
  title: string
  right?: ReactNode
  className?: string
}) {
  return (
    <div className={cx('flex items-end justify-between gap-4', className)}>
      <div>
        {eyebrow && (
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">
            {eyebrow}
          </div>
        )}
        <h2 className="font-display text-lg font-bold text-white">{title}</h2>
      </div>
      {right}
    </div>
  )
}

// ── Status / severity colours (dark-theme palette) ───────────────────────────
export const STATUS_META: Record<ParcelStatus, { label: string; color: string }> = {
  identified: { label: 'Identified', color: '#60a5fa' },
  notified: { label: 'Notified', color: '#a78bfa' },
  surveyed: { label: 'Surveyed', color: '#2dd4bf' },
  award: { label: 'Award', color: '#fbbf24' },
  acquired: { label: 'Acquired', color: '#34d399' },
  disputed: { label: 'Disputed', color: '#f87171' },
}

export const RISK_META: Record<RiskLevel, { label: string; color: string }> = {
  low: { label: 'Low', color: '#34d399' },
  medium: { label: 'Medium', color: '#fbbf24' },
  high: { label: 'High', color: '#fb923c' },
  critical: { label: 'Critical', color: '#f43f5e' },
}

const PAYMENT_META: Record<PaymentStatus, { label: string; color: string }> = {
  pending: { label: 'Pending', color: '#94a3b8' },
  initiated: { label: 'Initiated', color: '#38bdf8' },
  completed: { label: 'Paid', color: '#34d399' },
  failed: { label: 'Held', color: '#f43f5e' },
}

const SEV_META: Record<Severity, string> = {
  low: '#34d399',
  medium: '#fbbf24',
  high: '#fb923c',
  critical: '#f43f5e',
}

export const STAGE_STATUS_COLOR: Record<StageStatus, string> = {
  pending: '#475569',
  in_progress: '#38bdf8',
  completed: '#34d399',
  breached: '#f43f5e',
}

// ── Monochrome chip ──────────────────────────────────────────────────────────
export function Badge({
  children,
  dotColor,
  className,
}: {
  children: ReactNode
  dotColor?: string
  className?: string
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold leading-none text-neutral-200',
        className,
      )}
    >
      {dotColor && <span className="h-1.5 w-1.5 rounded-full" style={{ background: dotColor }} />}
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: ParcelStatus }) {
  const m = STATUS_META[status]
  return <Badge dotColor={m.color}>{m.label}</Badge>
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  const m = RISK_META[level]
  return <Badge dotColor={m.color}>{m.label}</Badge>
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  const m = PAYMENT_META[status]
  return <Badge dotColor={m.color}>{m.label}</Badge>
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return <Badge dotColor={SEV_META[severity]}>{severity[0].toUpperCase() + severity.slice(1)}</Badge>
}

// ── Progress ─────────────────────────────────────────────────────────────────
export function Progress({ value, color = '#e5e5e5', className }: { value: number; color?: string; className?: string }) {
  return (
    <div className={cx('h-1.5 w-full overflow-hidden rounded-full bg-white/8', className)}>
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{ width: `${Math.max(2, Math.min(100, value * 100))}%`, background: color }}
      />
    </div>
  )
}

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] font-medium text-neutral-300', className)}>
      {children}
    </span>
  )
}

export function EmptyState({ icon, title, hint }: { icon: ReactNode; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-mist">
        {icon}
      </div>
      <div className="font-semibold text-neutral-300">{title}</div>
      {hint && <div className="max-w-xs text-sm text-mist">{hint}</div>}
    </div>
  )
}

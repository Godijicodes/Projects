import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Layers, Route, TriangleAlert, ShieldAlert, Banknote, Map as MapIcon,
  ScanText, Gavel, Satellite, GitBranch, ArrowRight, Activity as ActivityIcon,
} from 'lucide-react'
import ParcelMap from '@/components/map/ParcelMap'
import { KPICard, ChartCard } from '@/components/widgets'
import { Card, RiskBadge, STATUS_META } from '@/components/ui'
import {
  parcels, stats, activity, stageHistogram, statusDistribution, riskByParcel,
} from '@/lib/seed'
import { STAGE_DEFS } from '@/lib/stages'
import { inrCompact, num, relTime } from '@/lib/format'
import type { ActivityItem } from '@/lib/types'

const KIND_ICON: Record<ActivityItem['kind'], { icon: typeof ScanText; color: string }> = {
  ocr: { icon: ScanText, color: '#38bdf8' },
  stage: { icon: GitBranch, color: '#2dd4bf' },
  payment: { icon: Banknote, color: '#34d399' },
  audit: { icon: Satellite, color: '#a78bfa' },
  hearing: { icon: Gavel, color: '#fbbf24' },
  risk: { icon: ShieldAlert, color: '#fb923c' },
}

function StagePipeline() {
  const hist = stageHistogram()
  const max = Math.max(...hist.map((h) => h.count), 1)
  return (
    <div className="space-y-2">
      {hist.map((h) => (
        <div key={h.number} className="flex items-center gap-3">
          <div className="w-6 text-right text-[11px] font-semibold tabnum text-mist">{h.number}</div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="truncate text-[11px] text-neutral-300">{STAGE_DEFS[h.number - 1].name}</span>
              <span className="ml-2 text-[11px] font-semibold tabnum text-neutral-200">{h.count}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-sky-400 transition-[width] duration-700"
                style={{ width: `${(h.count / max) * 100}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function StatusLegend() {
  const dist = statusDistribution()
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
      {dist.map((d) => (
        <div key={d.status} className="flex items-center gap-1.5 text-[11px] text-mist">
          <span className="h-2 w-2 rounded-sm" style={{ background: STATUS_META[d.status].color }} />
          {STATUS_META[d.status].label}
          <span className="font-semibold tabnum text-neutral-300">{d.count}</span>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<string | null>(null)

  const alerts = [...parcels]
    .filter((p) => p.riskLevel === 'high' || p.riskLevel === 'critical')
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 6)

  return (
    <div className="space-y-5">
      {/* Live banner */}
      <div className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-emerald-400 live-dot" />
        <span className="text-sm text-neutral-300">
          <span className="font-semibold text-white">Live</span> — {num(stats.totalParcels)} parcels streaming across NH-44 Corridor · auto-refresh 30s
        </span>
        <span className="ml-auto hidden text-xs text-mist sm:block">Avg cycle {stats.avgCycleDays} days · ↓ from 305</span>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KPICard icon={<Layers className="h-5 w-5" />} label="Active Projects" value={String(stats.activeProjects)} sub="Highway · Rail · Industrial" trend={{ dir: 'up', value: '2 new', good: true }} />
        <KPICard icon={<Route className="h-5 w-5" />} label="Parcels In Progress" value={num(stats.inProgress)} sub={`of ${stats.totalParcels} total`} accent="#38bdf8" />
        <KPICard icon={<TriangleAlert className="h-5 w-5" />} label="SLA Breaches" value={String(stats.slaBreaches)} sub="require escalation" alert={stats.slaBreaches > 0} />
        <KPICard icon={<ShieldAlert className="h-5 w-5" />} label="High-Risk Parcels" value={String(stats.highRisk)} sub="flagged by risk engine" accent="#fb923c" />
        <KPICard icon={<Banknote className="h-5 w-5" />} label="Compensation Paid" value={inrCompact(stats.compensationPaid)} sub={`of ${inrCompact(stats.compensationAwarded)} awarded`} accent="#34d399" trend={{ dir: 'up', value: '100% SLA', good: true }} />
      </div>

      {/* Map + Pipeline */}
      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Card className="relative overflow-hidden p-0">
          <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between gap-2 bg-black/55 p-4">
            <div className="flex items-center gap-2">
              <MapIcon className="h-4 w-4 text-brand" />
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand/80">Cadastral Overlay</div>
                <div className="text-sm font-bold text-neutral-100">NH-44 Corridor · Sonipat, Haryana</div>
              </div>
            </div>
            <button
              onClick={() => navigate('/app/parcels')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-ink-800/70 px-3 py-1.5 text-xs font-semibold text-neutral-200 backdrop-blur hover:bg-ink-700"
            >
              Open workspace <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <ParcelMap parcels={parcels} colorBy="status" selectedId={selected} onSelect={setSelected} className="h-[420px] w-full" />
          <div className="absolute bottom-0 left-0 right-0 z-10 bg-black/55 p-4 pt-8">
            <StatusLegend />
          </div>
        </Card>

        <ChartCard eyebrow="Lifecycle" title="Stage Pipeline" right={<span className="text-[11px] text-mist">parcels per stage</span>}>
          <StagePipeline />
        </ChartCard>
      </div>

      {/* Activity + Risk alerts */}
      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ActivityIcon className="h-4 w-4 text-brand" />
              <h3 className="font-display text-[15px] font-bold text-neutral-100">Recent Activity</h3>
            </div>
            <span className="text-[11px] text-mist">live feed</span>
          </div>
          <div className="mt-4 space-y-1">
            {activity.slice(0, 8).map((a) => {
              const meta = KIND_ICON[a.kind]
              return (
                <div key={a.id} className="flex items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.03]">
                  <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/8" style={{ color: meta.color, background: `${meta.color}14` }}>
                    <meta.icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] text-neutral-200">{a.action}</div>
                    <div className="text-[11px] text-mist">Khasra {a.parcelNumber} · {a.actor}</div>
                  </div>
                  <div className="whitespace-nowrap text-[11px] text-mist">{relTime(a.at)}</div>
                </div>
              )
            })}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-neutral-300" />
              <h3 className="font-display text-[15px] font-bold text-neutral-100">Risk Alerts</h3>
            </div>
            <button onClick={() => navigate('/app/risk')} className="text-[11px] font-semibold text-brand hover:underline">View engine</button>
          </div>
          <div className="mt-4 space-y-2">
            {alerts.map((p) => (
              <button
                key={p.id}
                onClick={() => navigate('/app/parcels')}
                className="flex w-full items-center gap-3 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5 text-left transition-colors hover:border-white/15 hover:bg-white/[0.04]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-neutral-100">Khasra {p.parcelNumber}</span>
                    <span className="truncate text-[11px] text-mist">{p.ownerName} · {p.village}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-mist">
                    {riskByParcel[p.id].drivers.join(' · ')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-sm font-extrabold tabnum text-neutral-100">{Math.round(p.riskScore * 100)}</div>
                  <RiskBadge level={p.riskLevel} />
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

import { useState } from 'react'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  RadarChart, PolarGrid, PolarAngleAxis, Radar as RadarShape,
} from 'recharts'
import { ShieldAlert, Gauge, Flame, TrendingUp } from 'lucide-react'
import { Card, RiskBadge, RISK_META } from '@/components/ui'
import { ChartCard, ChartTooltip } from '@/components/widgets'
import { parcels, riskByParcel, riskDistribution } from '@/lib/seed'
import { RISK_FACTOR_LABELS, RISK_WEIGHTS } from '@/lib/risk'
import { cx } from '@/lib/format'
import type { RiskFactorScores } from '@/lib/types'

function portfolioFactors(): RiskFactorScores {
  const keys = Object.keys(RISK_WEIGHTS) as (keyof RiskFactorScores)[]
  const sum: RiskFactorScores = { ownership: 0, litigation: 0, compensationSla: 0, completeness: 0, documentQuality: 0, areaDiscrepancy: 0, encroachment: 0 }
  const all = Object.values(riskByParcel)
  all.forEach((r) => keys.forEach((k) => (sum[k] += r.factors[k])))
  keys.forEach((k) => (sum[k] = sum[k] / all.length))
  return sum
}

export default function Risk() {
  const [hover, setHover] = useState<number | null>(null)
  const dist = riskDistribution()
  const avg = portfolioFactors()
  const portfolioIndex = parcels.reduce((s, p) => s + p.riskScore, 0) / parcels.length
  const critical = parcels.filter((p) => p.riskLevel === 'critical').length
  const high = parcels.filter((p) => p.riskLevel === 'high').length

  const pieData = dist.map((d) => ({ name: RISK_META[d.level].label, value: d.count, color: RISK_META[d.level].color }))
  const radarData = (Object.keys(RISK_WEIGHTS) as (keyof RiskFactorScores)[]).map((k) => ({
    factor: RISK_FACTOR_LABELS[k].split(' ')[0],
    score: Math.round(avg[k] * 100),
    fullMark: 100,
  }))

  const top = [...parcels].sort((a, b) => b.riskScore - a.riskScore).slice(0, 10)

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard icon={<Gauge className="h-5 w-5" />} value={`${Math.round(portfolioIndex * 100)}`} label="Portfolio Risk Index" color="#fb923c" sub="weighted mean of all parcels" />
        <MetricCard icon={<Flame className="h-5 w-5" />} value={String(critical)} label="Critical Parcels" color="#f43f5e" sub="score ≥ 80" />
        <MetricCard icon={<ShieldAlert className="h-5 w-5" />} value={String(high)} label="High-Risk Parcels" color="#fb923c" sub="score 60–79" />
        <MetricCard icon={<TrendingUp className="h-5 w-5" />} value="40%" label="Litigation Reduction" color="#34d399" sub="vs manual baseline" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Donut */}
        <ChartCard eyebrow="Distribution" title="Risk Levels">
          <div className="relative">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={62} outerRadius={92} paddingAngle={2} stroke="none">
                  {pieData.map((e, i) => (
                    <Cell key={i} fill={e.color} opacity={hover === null || hover === i ? 1 : 0.35} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="font-display text-3xl font-extrabold tabnum text-neutral-50">{parcels.length}</div>
              <div className="text-[11px] text-mist">parcels scored</div>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {dist.map((d) => (
              <div key={d.level} className="flex items-center gap-2 rounded-lg border border-white/6 bg-white/[0.02] px-3 py-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: RISK_META[d.level].color }} />
                <span className="text-[12px] text-neutral-300">{RISK_META[d.level].label}</span>
                <span className="ml-auto font-semibold tabnum text-neutral-100">{d.count}</span>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Radar + weights */}
        <ChartCard eyebrow="Explainable Model" title="7-Factor Risk Weighting" right={<span className="text-[11px] text-mist">portfolio average</span>}>
          <div className="grid gap-4 md:grid-cols-[1fr_0.9fr]">
            <ResponsiveContainer width="100%" height={230}>
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="rgba(148,163,184,0.15)" />
                <PolarAngleAxis dataKey="factor" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <RadarShape dataKey="score" stroke="#2dd4bf" fill="#2dd4bf" fillOpacity={0.28} />
                <Tooltip content={<ChartTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
            <div className="space-y-2 self-center">
              {(Object.keys(RISK_WEIGHTS) as (keyof RiskFactorScores)[]).map((k) => (
                <div key={k}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-neutral-300">{RISK_FACTOR_LABELS[k]}</span>
                    <span className="tabnum font-semibold text-brand">{Math.round(RISK_WEIGHTS[k] * 100)}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-teal-400" style={{ width: `${RISK_WEIGHTS[k] * 100 * 4}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Top risk table */}
      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <h3 className="font-display text-[15px] font-bold text-neutral-100">Highest-Risk Parcels</h3>
          <span className="text-[11px] text-mist">ranked by weighted score</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-white/8 text-[11px] uppercase tracking-wider text-mist">
                <th className="px-5 py-3 font-semibold">Khasra</th>
                <th className="px-3 py-3 font-semibold">Owner / Village</th>
                <th className="px-3 py-3 font-semibold">Primary drivers</th>
                <th className="px-3 py-3 font-semibold">Stage</th>
                <th className="px-3 py-3 text-right font-semibold">Score</th>
                <th className="px-5 py-3 text-right font-semibold">Level</th>
              </tr>
            </thead>
            <tbody>
              {top.map((p) => (
                <tr key={p.id} className="border-b border-white/5 transition-colors hover:bg-white/[0.02]">
                  <td className="px-5 py-3 font-semibold text-neutral-100">{p.parcelNumber}</td>
                  <td className="px-3 py-3 text-mist"><span className="text-neutral-200">{p.ownerName}</span> · {p.village}</td>
                  <td className="px-3 py-3 text-mist">{riskByParcel[p.id].drivers.join(' · ')}</td>
                  <td className="px-3 py-3 tabnum text-mist">{p.currentStage}/12</td>
                  <td className="px-3 py-3 text-right">
                    <div className="ml-auto flex w-28 items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
                        <div className="h-full rounded-full" style={{ width: `${p.riskScore * 100}%`, background: RISK_META[p.riskLevel].color }} />
                      </div>
                      <span className="w-7 text-right font-semibold tabnum text-neutral-100">{Math.round(p.riskScore * 100)}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right"><RiskBadge level={p.riskLevel} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function MetricCard({ icon, value, label, color, sub }: { icon: React.ReactNode; value: string; label: string; color: string; sub: string }) {
  return (
    <Card hover className={cx('relative overflow-hidden p-5')}>
      <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-[0.16] blur-2xl" style={{ background: color }} />
      <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10" style={{ color, background: `${color}18` }}>{icon}</div>
      <div className="mt-4 font-display text-[26px] font-extrabold leading-none tabnum text-neutral-50">{value}</div>
      <div className="mt-1.5 text-[13px] font-medium text-neutral-300">{label}</div>
      <div className="mt-0.5 text-[11px] text-mist">{sub}</div>
    </Card>
  )
}

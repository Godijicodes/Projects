import {
  RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer,
  PieChart, Pie, Cell, Tooltip,
} from 'recharts'
import { Banknote, Wallet, Clock, ShieldCheck } from 'lucide-react'
import { Card, PaymentBadge } from '@/components/ui'
import { ChartCard, ChartTooltip } from '@/components/widgets'
import { awards, parcelById } from '@/lib/seed'
import { inrCompact, inrFull, shortDate } from '@/lib/format'

const PAY_COLORS: Record<string, string> = {
  completed: '#34d399',
  initiated: '#38bdf8',
  pending: '#94a3b8',
  failed: '#f43f5e',
}

export default function Compensation() {
  const totalAwarded = awards.reduce((s, a) => s + a.awardedAmount, 0)
  const paidAwards = awards.filter((a) => a.paymentStatus === 'completed')
  const totalPaid = paidAwards.reduce((s, a) => s + a.awardedAmount, 0)
  const pending = awards.filter((a) => a.paymentStatus !== 'completed')
  const pendingAmt = pending.reduce((s, a) => s + a.awardedAmount, 0)

  const now = Date.now()
  const onTrack = awards.filter((a) => a.paymentStatus === 'completed' || now <= new Date(a.slaDueDate).getTime()).length
  const compliance = Math.round((onTrack / awards.length) * 100)

  const breakdown = (['completed', 'initiated', 'pending', 'failed'] as const).map((k) => ({
    name: k === 'completed' ? 'Paid' : k === 'failed' ? 'Held' : k[0].toUpperCase() + k.slice(1),
    value: awards.filter((a) => a.paymentStatus === k).length,
    color: PAY_COLORS[k],
  })).filter((x) => x.value > 0)

  const gauge = [{ name: 'SLA', value: compliance, fill: compliance >= 90 ? '#34d399' : compliance >= 70 ? '#fbbf24' : '#f43f5e' }]

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric icon={<Banknote className="h-5 w-5" />} value={inrCompact(totalAwarded)} label="Total Awarded" color="#38bdf8" sub={`${awards.length} awards declared`} />
        <Metric icon={<Wallet className="h-5 w-5" />} value={inrCompact(totalPaid)} label="Disbursed via DBT" color="#34d399" sub={`${paidAwards.length} payments completed`} />
        <Metric icon={<Clock className="h-5 w-5" />} value={inrCompact(pendingAmt)} label="Pending Disbursement" color="#fb923c" sub={`${pending.length} awaiting release`} />
        <Metric icon={<ShieldCheck className="h-5 w-5" />} value={`${compliance}%`} label="30-Day SLA Compliance" color="#34d399" sub="within statutory window" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Gauge */}
        <ChartCard eyebrow="Compliance" title="Compensation SLA">
          <div className="relative">
            <ResponsiveContainer width="100%" height={210}>
              <RadialBarChart innerRadius="72%" outerRadius="100%" data={gauge} startAngle={220} endAngle={-40}>
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar dataKey="value" cornerRadius={12} background={{ fill: 'rgba(255,255,255,0.05)' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="font-display text-4xl font-extrabold tabnum text-neutral-50">{compliance}%</div>
              <div className="text-[11px] text-mist">on-time settlement</div>
            </div>
          </div>
          <div className="mt-2 text-center text-[12px] text-mist">Direct settlement under strict <span className="text-neutral-300">30-day</span> compensation SLA.</div>
        </ChartCard>

        {/* Breakdown donut */}
        <ChartCard eyebrow="Disbursement" title="Payment Status">
          <div className="relative">
            <ResponsiveContainer width="100%" height={210}>
              <PieChart>
                <Pie data={breakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={58} outerRadius={88} paddingAngle={2} stroke="none">
                  {breakdown.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="font-display text-2xl font-extrabold tabnum text-neutral-50">{awards.length}</div>
              <div className="text-[11px] text-mist">awards</div>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {breakdown.map((b) => (
              <div key={b.name} className="flex items-center gap-2 text-[12px] text-mist">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: b.color }} />{b.name}
                <span className="ml-auto font-semibold tabnum text-neutral-200">{b.value}</span>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Awarded vs paid bar */}
        <ChartCard eyebrow="Coverage" title="Awarded vs Paid">
          <div className="flex h-[210px] flex-col justify-center gap-6">
            <BarRow label="Awarded" amount={totalAwarded} max={totalAwarded} color="#38bdf8" />
            <BarRow label="Disbursed" amount={totalPaid} max={totalAwarded} color="#34d399" />
            <BarRow label="Pending" amount={pendingAmt} max={totalAwarded} color="#fb923c" />
            <div className="rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2 text-center text-[12px] text-mist">
              <span className="font-semibold text-white">{Math.round((totalPaid / totalAwarded) * 100)}%</span> of awarded value disbursed
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Table */}
      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <h3 className="font-display text-[15px] font-bold text-neutral-100">Compensation Ledger</h3>
          <span className="text-[11px] text-mist">{awards.length} awards</span>
        </div>
        <div className="max-h-[440px] overflow-auto">
          <table className="w-full min-w-[780px] text-left text-[13px]">
            <thead className="sticky top-0 bg-ink-800/95 backdrop-blur">
              <tr className="border-b border-white/8 text-[11px] uppercase tracking-wider text-mist">
                <th className="px-5 py-3 font-semibold">Khasra</th>
                <th className="px-3 py-3 font-semibold">Owner</th>
                <th className="px-3 py-3 text-right font-semibold">Awarded</th>
                <th className="px-3 py-3 font-semibold">Award date</th>
                <th className="px-3 py-3 font-semibold">SLA deadline</th>
                <th className="px-3 py-3 font-semibold">DBT ref</th>
                <th className="px-5 py-3 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {[...awards].sort((a, b) => b.awardedAmount - a.awardedAmount).map((a) => {
                const p = parcelById(a.parcelId)
                return (
                  <tr key={a.id} className="border-b border-white/5 transition-colors hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-semibold text-neutral-100">{p?.parcelNumber}</td>
                    <td className="px-3 py-3 text-mist">{p?.ownerName}</td>
                    <td className="px-3 py-3 text-right font-semibold tabnum text-neutral-200" title={inrFull(a.awardedAmount)}>{inrCompact(a.awardedAmount)}</td>
                    <td className="px-3 py-3 tabnum text-mist">{shortDate(a.awardDate)}</td>
                    <td className="px-3 py-3 tabnum text-mist">{shortDate(a.slaDueDate)}</td>
                    <td className="px-3 py-3 font-mono text-[11px] text-mist">{a.paymentRef ?? '—'}</td>
                    <td className="px-5 py-3 text-right"><PaymentBadge status={a.paymentStatus} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function Metric({ icon, value, label, color, sub }: { icon: React.ReactNode; value: string; label: string; color: string; sub: string }) {
  return (
    <Card hover className="relative overflow-hidden p-5">
      <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-[0.16] blur-2xl" style={{ background: color }} />
      <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10" style={{ color, background: `${color}18` }}>{icon}</div>
      <div className="mt-4 font-display text-[24px] font-extrabold leading-none tabnum text-neutral-50">{value}</div>
      <div className="mt-1.5 text-[13px] font-medium text-neutral-300">{label}</div>
      <div className="mt-0.5 text-[11px] text-mist">{sub}</div>
    </Card>
  )
}

function BarRow({ label, amount, max, color }: { label: string; amount: number; max: number; color: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[12px]">
        <span className="text-neutral-300">{label}</span>
        <span className="font-semibold tabnum text-neutral-100">{inrCompact(amount)}</span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.max(3, (amount / max) * 100)}%`, background: color }} />
      </div>
    </div>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Search, Map as MapIcon, User, Ruler, Compass, ScanText, GitBranch,
  Gavel, Banknote, Satellite, LayoutGrid, MousePointerClick, Landmark, TriangleAlert, Check, Upload, X,
} from 'lucide-react'
import ParcelMap from '@/components/map/ParcelMap'
import { StageTimeline } from '@/components/widgets'
import {
  Card, StatusBadge, RiskBadge, PaymentBadge, SeverityBadge, STATUS_META, RISK_META, Progress, Pill, EmptyState,
} from '@/components/ui'
import {
  parcels as seedParcels, riskByParcel as seedRiskByParcel, stagesByParcel as seedStagesByParcel, docsForParcel, hearingsForParcel, auditForParcel, awardForParcel,
  parcelPolygon, buildStages, buildRiskFactors, VILLAGES,
} from '@/lib/seed'
import { RISK_FACTOR_LABELS, RISK_WEIGHTS, overallRisk, riskLevel, topDrivers } from '@/lib/risk'
import { cx, ha, inrCompact, inrFull, shortDate, toHa, AREA_UNITS, AREA_UNIT_LABELS, type AreaUnit } from '@/lib/format'
import type { ParcelStatus, RiskLevel, Parcel, RiskAssessment, Stage } from '@/lib/types'

const STATUS_ORDER: ParcelStatus[] = ['identified', 'notified', 'surveyed', 'award', 'acquired', 'disputed']
const RISK_ORDER: RiskLevel[] = ['low', 'medium', 'high', 'critical']

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'documents', label: 'Documents', icon: ScanText },
  { id: 'timeline', label: 'Timeline', icon: GitBranch },
  { id: 'hearings', label: 'Hearings', icon: Gavel },
  { id: 'compensation', label: 'Compensation', icon: Banknote },
  { id: 'audit', label: 'Audit', icon: Satellite },
] as const
type TabId = (typeof TABS)[number]['id']

function confColor(c: number) {
  return c >= 0.8 ? '#34d399' : c >= 0.5 ? '#fbbf24' : '#f43f5e'
}

export default function Parcels() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const [statusF, setStatusF] = useState<ParcelStatus | 'all'>('all')
  const [riskF, setRiskF] = useState<RiskLevel | 'all'>('all')
  const [colorBy, setColorBy] = useState<'status' | 'risk'>('status')
  const [parcelsLocal, setParcelsLocal] = useState<Parcel[]>(() => [...seedParcels])
  const [riskByParcelLocal, setRiskByParcelLocal] = useState<Record<string, RiskAssessment>>(() => ({ ...seedRiskByParcel }))
  const [stagesByParcelLocal, setStagesByParcelLocal] = useState<Record<string, Stage[]>>(() => ({ ...seedStagesByParcel }))
  const [selected, setSelected] = useState<string | null>(seedParcels[0]?.id ?? null)
  const [tab, setTab] = useState<TabId>('overview')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null) setQuery(q)
    const parcelId = searchParams.get('parcel')
    if (parcelId && (parcelsLocal.some((p) => p.id === parcelId) || seedParcels.some((p) => p.id === parcelId))) {
      setSelected(parcelId)
      setStatusF('all')
      setRiskF('all')
      requestAnimationFrame(() => {
        listRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
      })
    }
  }, [searchParams, parcelsLocal])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(t)
  }, [toast])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return parcelsLocal.filter((p) => {
      if (statusF !== 'all' && p.status !== statusF) return false
      if (riskF !== 'all' && p.riskLevel !== riskF) return false
      if (q && !`${p.parcelNumber} ${p.ownerName} ${p.village}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [query, statusF, riskF, parcelsLocal])

  const parcel = parcelsLocal.find((p) => p.id === selected) ?? null
  const risk = parcel ? (riskByParcelLocal[parcel.id] ?? seedRiskByParcel[parcel.id] ?? null) : null
  const stages = parcel ? (stagesByParcelLocal[parcel.id] ?? seedStagesByParcel[parcel.id] ?? []) : []
  const docs = parcel ? docsForParcel(parcel.id) : []
  const hears = parcel ? hearingsForParcel(parcel.id) : []
  const audits = parcel ? auditForParcel(parcel.id) : []
  const award = parcel ? awardForParcel(parcel.id) : undefined

  const handleCreateParcel = (data: { parcelNumber: string; ownerName: string; areaHa: number }) => {
    const exists = parcelsLocal.some((p) => p.parcelNumber.trim().toLowerCase() === data.parcelNumber.trim().toLowerCase())
    if (exists) return { error: `Parcel ${data.parcelNumber} already exists` } as const

    const id = `p-custom-${Date.now().toString(36)}`
    // place new parcel just east of existing grid (col 7, row varies) to avoid overlap
    const col = 7 + (parcelsLocal.length % 3) * 0.9
    const row = (parcelsLocal.length % 6)
    const { poly, centroid } = parcelPolygon(col, row)

    const factors = buildRiskFactors(1, false)
    // new uploads are low-risk fresh identifies
    factors.ownership = 0.35
    factors.completeness = 0.4
    factors.documentQuality = 0.3
    const overall = Math.round(overallRisk(factors) * 1000) / 1000
    const level = riskLevel(overall)

    const newParcel: Parcel = {
      id,
      projectId: 'prj-nh44',
      parcelNumber: data.parcelNumber.trim(),
      ownerName: data.ownerName.trim(),
      fatherName: '—',
      village: VILLAGES[parcelsLocal.length % VILLAGES.length],
      tehsil: 'Sonipat',
      district: 'Sonipat',
      state: 'Haryana',
      areaHa: Math.round(data.areaHa * 100) / 100,
      landUse: 'agricultural',
      status: 'identified',
      geometry: { type: 'Polygon', coordinates: poly },
      centroid,
      riskScore: overall,
      riskLevel: level,
      currentStage: 1,
      boundaries: {
        north: `Khasra ${Math.floor(Math.random() * 200 + 100)}`,
        south: 'NH-44 Service Road',
        east: `Khasra ${Math.floor(Math.random() * 200 + 100)}`,
        west: `Khasra ${Math.floor(Math.random() * 200 + 100)}`,
      },
    }

    const riskEntry: RiskAssessment = {
      parcelId: id,
      factors,
      overall,
      level,
      drivers: topDrivers(factors),
      assessedAt: new Date().toISOString(),
    }

    setParcelsLocal((prev) => [newParcel, ...prev])
    setRiskByParcelLocal((prev) => ({ ...prev, [id]: riskEntry }))
    setStagesByParcelLocal((prev) => ({ ...prev, [id]: buildStages(1, false) }))
    setSelected(id)
    setStatusF('all')
    setRiskF('all')
    setQuery('')
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    })
    setToast(`Khasra ${data.parcelNumber} added`)
    return { error: null } as const
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
          <Search className="h-4 w-4 text-mist" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search khasra, owner or village…"
            className="w-full bg-transparent text-sm text-neutral-200 placeholder:text-mist/70 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.02] p-1">
          <button onClick={() => setColorBy('status')} className={cx('rounded-md px-3 py-1.5 text-xs font-semibold transition-colors', colorBy === 'status' ? 'bg-brand/15 text-brand' : 'text-mist hover:text-neutral-200')}>Status</button>
          <button onClick={() => setColorBy('risk')} className={cx('rounded-md px-3 py-1.5 text-xs font-semibold transition-colors', colorBy === 'risk' ? 'bg-brand/15 text-brand' : 'text-mist hover:text-neutral-200')}>Risk</button>
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap items-center gap-2">
        <FilterChip active={statusF === 'all'} onClick={() => setStatusF('all')} label={`All (${parcelsLocal.length})`} />
        {STATUS_ORDER.map((s) => (
          <FilterChip key={s} active={statusF === s} onClick={() => setStatusF(statusF === s ? 'all' : s)} label={STATUS_META[s].label} color={STATUS_META[s].color} />
        ))}
        <div className="mx-1 h-5 w-px bg-white/10" />
        {RISK_ORDER.map((r) => (
          <FilterChip key={r} active={riskF === r} onClick={() => setRiskF(riskF === r ? 'all' : r)} label={RISK_META[r].label + ' risk'} color={RISK_META[r].color} />
        ))}
      </div>

      {/* Upload bar — same height as filter chips */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
        <div className="flex items-center gap-2 text-[12px] text-mist">
          <Upload className="h-3.5 w-3.5" />
          <span>Uploaded parcels appear instantly in list & map</span>
          <span className="hidden text-mist/60 sm:inline">· {parcelsLocal.length} total</span>
        </div>
        <button
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white px-3 py-1.5 text-[12px] font-bold leading-none text-black transition-transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <Upload className="h-3.5 w-3.5" /> Upload
        </button>
      </div>

      {/* List + Map */}
      <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
        <Card className="flex max-h-[560px] flex-col overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
            <span className="text-[13px] font-semibold text-neutral-200">{filtered.length} parcels</span>
            <span className="text-[11px] text-mist">sorted by risk</span>
          </div>
          <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto">
            {[...filtered].sort((a, b) => b.riskScore - a.riskScore).map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className={cx('flex w-full items-center gap-3 border-b border-white/5 px-4 py-3 text-left transition-colors', selected === p.id ? 'bg-brand/[0.07]' : 'hover:bg-white/[0.03]')}
              >
                <span className="h-8 w-1 rounded-full" style={{ background: (colorBy === 'risk' ? RISK_META[p.riskLevel] : STATUS_META[p.status]).color }} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-neutral-100">Khasra {p.parcelNumber}</span>
                    <span className="truncate text-[11px] text-mist">{p.ownerName}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-mist">
                    <span>{p.village}</span>·<span>{ha(p.areaHa)}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={p.status} />
                  <span className="text-[10px] font-semibold tabnum" style={{ color: RISK_META[p.riskLevel].color }}>R {Math.round(p.riskScore * 100)}</span>
                </div>
              </button>
            ))}
            {filtered.length === 0 && <EmptyState icon={<Search className="h-5 w-5" />} title="No parcels match" hint="Adjust your filters or search." />}
          </div>
        </Card>

        <Card className="relative overflow-hidden p-0">
          <ParcelMap parcels={filtered} colorBy={colorBy} selectedId={selected} onSelect={setSelected} className="h-[560px] w-full" />
          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-lg border border-white/12 bg-ink-900/80 px-3 py-1.5 backdrop-blur">
            <MapIcon className="h-3.5 w-3.5 text-brand" />
            <span className="text-[11px] font-semibold text-neutral-200">Coloured by {colorBy}</span>
          </div>
        </Card>
      </div>

      {/* Detail */}
      {parcel && risk ? (
        <Card className="overflow-hidden p-0">
          {/* Detail header */}
          <div className="flex flex-wrap items-center gap-4 border-b border-white/8 bg-white/[0.02] px-5 py-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-lg font-bold text-neutral-50">Khasra {parcel.parcelNumber}</h2>
                <StatusBadge status={parcel.status} />
                <RiskBadge level={parcel.riskLevel} />
              </div>
              <div className="mt-0.5 text-[13px] text-mist">{parcel.ownerName} · {parcel.village}, {parcel.tehsil}, {parcel.district} ({parcel.state})</div>
            </div>
            <div className="ml-auto flex items-center gap-5">
              <MiniStat label="Area" value={ha(parcel.areaHa)} />
              <MiniStat label="Risk score" value={String(Math.round(parcel.riskScore * 100))} color={RISK_META[parcel.riskLevel].color} />
              <MiniStat label="Stage" value={`${parcel.currentStage} / 12`} />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 overflow-x-auto border-b border-white/8 px-3 py-2">
            {TABS.map((t) => {
              const count = t.id === 'documents' ? docs.length : t.id === 'hearings' ? hears.length : t.id === 'audit' ? audits.length : 0
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={cx('flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-colors', tab === t.id ? 'bg-brand/12 text-neutral-50' : 'text-mist hover:bg-white/[0.03] hover:text-neutral-200')}
                >
                  <t.icon className={cx('h-4 w-4', tab === t.id ? 'text-brand' : '')} />
                  {t.label}
                  {count > 0 && <span className="rounded-full bg-white/10 px-1.5 text-[10px] tabnum text-neutral-300">{count}</span>}
                </button>
              )
            })}
          </div>

          <div className="p-5">
            {tab === 'overview' && (
              <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <Field icon={<User className="h-3.5 w-3.5" />} label="Owner" value={parcel.ownerName} />
                    <Field icon={<User className="h-3.5 w-3.5" />} label="Father / Vendor" value={parcel.fatherName} />
                    <Field icon={<Ruler className="h-3.5 w-3.5" />} label="Area" value={ha(parcel.areaHa)} />
                    <Field icon={<Landmark className="h-3.5 w-3.5" />} label="Land use" value={parcel.landUse} />
                    <Field icon={<MapIcon className="h-3.5 w-3.5" />} label="Village" value={parcel.village} />
                    <Field icon={<Compass className="h-3.5 w-3.5" />} label="Tehsil" value={parcel.tehsil} />
                  </div>
                  <div>
                    <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-mist">Boundaries</div>
                    <div className="grid grid-cols-2 gap-2">
                      {([['North', parcel.boundaries.north], ['South', parcel.boundaries.south], ['East', parcel.boundaries.east], ['West', parcel.boundaries.west]] as const).map(([dir, val]) => (
                        <div key={dir} className="rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-brand/70">{dir}</div>
                          <div className="text-[13px] text-neutral-200">{val}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Risk drivers */}
                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-mist">7-Factor Risk Model</span>
                    <span className="font-display text-lg font-extrabold tabnum" style={{ color: RISK_META[parcel.riskLevel].color }}>{Math.round(parcel.riskScore * 100)}</span>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {(Object.keys(RISK_WEIGHTS) as (keyof typeof RISK_WEIGHTS)[]).map((k) => (
                      <div key={k}>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-neutral-300">{RISK_FACTOR_LABELS[k]}</span>
                          <span className="tabnum text-mist">{Math.round(risk.factors[k] * 100)} · w{Math.round(RISK_WEIGHTS[k] * 100)}%</span>
                        </div>
                        <Progress value={risk.factors[k]} color={confColor(1 - risk.factors[k])} className="mt-1" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'documents' && (
              <div className="space-y-3">
                {docs.map((d) => (
                  <div key={d.id} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-brand"><ScanText className="h-4 w-4" /></div>
                      <div>
                        <div className="text-[13px] font-semibold text-neutral-100">{d.docType}</div>
                        <div className="text-[11px] text-mist">{d.language} · {d.scriptDetected} · OCR {Math.round(d.ocrConfidence * 100)}%</div>
                      </div>
                      <div className="ml-auto flex items-center gap-2">
                        <Pill>{d.status}</Pill>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {d.fields.slice(0, 8).map((f) => (
                        <div key={f.key} className="rounded-lg border border-white/6 bg-black/20 px-2.5 py-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-mist">{f.label}</span>
                            <span className="text-[9px] font-semibold tabnum" style={{ color: confColor(f.confidence) }}>{Math.round(f.confidence * 100)}%</span>
                          </div>
                          <div className="truncate text-[12px] text-neutral-200" title={f.value}>{f.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {docs.length === 0 && <EmptyState icon={<ScanText className="h-5 w-5" />} title="No documents yet" hint="Deeds appear here after upload & Indic OCR." />}
              </div>
            )}

            {tab === 'timeline' && (
              <div className="space-y-5">
                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                  <StageTimeline stages={stages} />
                </div>
                <div className="space-y-2">
                  {stages.map((s) => (
                    <div key={s.number} className="flex items-center gap-3 rounded-lg border border-white/6 bg-white/[0.02] px-3 py-2.5">
                      <span className="grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold" style={{ background: s.status === 'completed' ? '#ffffff22' : s.status === 'breached' ? '#ffffff22' : s.status === 'in_progress' ? '#cfcfcf22' : 'rgba(148,163,184,0.08)', color: s.status === 'completed' ? '#ffffff' : s.status === 'breached' ? '#ffffff' : s.status === 'in_progress' ? '#cfcfcf' : '#64748b' }}>
                        {s.status === 'completed' ? <Check className="h-3.5 w-3.5" /> : s.status === 'breached' ? <TriangleAlert className="h-3.5 w-3.5" /> : s.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-semibold text-neutral-200">{s.name}</div>
                        <div className="text-[11px] text-mist">{s.owner}{s.slaDays ? ` · SLA ${s.slaDays}d` : ' · continuous'}</div>
                      </div>
                      <div className="text-right text-[11px] text-mist">
                        {s.status === 'completed' && s.completedAt ? `Done ${shortDate(s.completedAt)}` : s.status === 'in_progress' && s.dueAt ? `Due ${shortDate(s.dueAt)}` : s.status === 'breached' ? <span className="font-semibold text-white">Breached</span> : 'Pending'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'hearings' && (
              <div className="space-y-3">
                {hears.map((h) => (
                  <div key={h.id} className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-4">
                    <div className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-neutral-300"><Gavel className="h-4 w-4" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold capitalize text-neutral-100">{h.type} hearing</span>
                        <Pill>{h.outcome}</Pill>
                      </div>
                      <div className="mt-0.5 text-[12px] text-mist">{h.notes}</div>
                      <div className="mt-1 text-[11px] text-mist">{shortDate(h.date)} · {h.attendees} attendees · {h.officer}</div>
                    </div>
                  </div>
                ))}
                {hears.length === 0 && <EmptyState icon={<Gavel className="h-5 w-5" />} title="No hearings scheduled" hint="Statutory hearings appear here once notified." />}
              </div>
            )}

            {tab === 'compensation' && (
              award ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-white/8 bg-white/[0.02] p-5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">Award Calculation</div>
                    <div className="mt-3 space-y-2 text-[13px]">
                      <Row k="Circle rate / sq.m" v={inrFull(award.circleRatePerSqm)} />
                      <Row k="Market multiplier" v={`${award.marketMultiplier}×`} />
                      <Row k="Solatium" v={`${Math.round(award.solatiumPct * 100)}%`} />
                      <Row k="Calculated" v={inrCompact(award.calculatedAmount)} />
                      <div className="my-2 h-px bg-white/8" />
                      <Row k="Awarded amount" v={inrCompact(award.awardedAmount)} strong />
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/8 bg-white/[0.02] p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-mist">Payment</span>
                      <PaymentBadge status={award.paymentStatus} />
                    </div>
                    <div className="mt-3 space-y-2 text-[13px]">
                      <Row k="Award date" v={shortDate(award.awardDate)} />
                      <Row k="SLA deadline" v={shortDate(award.slaDueDate)} />
                      <Row k="Paid on" v={award.paidDate ? shortDate(award.paidDate) : '—'} />
                      <Row k="DBT reference" v={award.paymentRef ?? 'pending'} />
                    </div>
                  </div>
                </div>
              ) : <EmptyState icon={<Banknote className="h-5 w-5" />} title="No award yet" hint="Compensation is calculated at the valuation stage (7)." />
            )}

            {tab === 'audit' && (
              <div className="space-y-3">
                {audits.map((a) => (
                  <div key={a.id} className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-4">
                    <div className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-neutral-300"><Satellite className="h-4 w-4" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold capitalize text-neutral-100">{a.type} audit</span>
                        <SeverityBadge severity={a.severity} />
                        {a.resolved ? <Pill className="text-white">resolved</Pill> : <Pill className="text-white">open</Pill>}
                      </div>
                      <div className="mt-0.5 text-[12px] text-mist">{a.finding}</div>
                      <div className="mt-1 text-[11px] text-mist">{shortDate(a.createdAt)} · {a.createdBy}</div>
                    </div>
                  </div>
                ))}
                {audits.length === 0 && <EmptyState icon={<Satellite className="h-5 w-5" />} title="No audit findings" hint="Satellite & field audits log here after handover." />}
              </div>
            )}
          </div>
        </Card>
      ) : (
        <Card className="p-5">
          <EmptyState icon={<MousePointerClick className="h-5 w-5" />} title="Select a parcel" hint="Pick a parcel from the list or map to view its full lifecycle." />
        </Card>
      )}

      {uploadOpen && (
        <UploadModal
          onClose={() => setUploadOpen(false)}
          onSubmit={handleCreateParcel}
        />
      )}

      {toast && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-white/12 bg-white px-4 py-3 text-sm font-semibold text-black shadow-2xl fade-up">
          <Check className="h-4 w-4" /> {toast}
        </div>
      )}
    </div>
  )
}

function UploadModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (d: { parcelNumber: string; ownerName: string; areaHa: number }) => { error: string | null } }) {
  const [parcelId, setParcelId] = useState('')
  const [owner, setOwner] = useState('')
  const [area, setArea] = useState('')
  const [unit, setUnit] = useState<AreaUnit>('hectare')
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleSubmit = () => {
    if (!parcelId.trim()) { setErr('Parcel ID is required'); return }
    if (!owner.trim() || owner.trim().length < 2) { setErr('Owner name must be at least 2 characters'); return }
    const n = Number(area)
    if (!area.trim() || Number.isNaN(n) || n <= 0) { setErr('Enter a valid land area > 0'); return }
    const areaHa = toHa(n, unit)
    if (areaHa <= 0 || areaHa > 1000) { setErr('Area out of range (0 — 1000 ha)'); return }
    const res = onSubmit({ parcelNumber: parcelId.trim(), ownerName: owner.trim(), areaHa })
    if (res.error) { setErr(res.error); return }
    onClose()
  }

  const previewHa = (() => {
    const n = Number(area)
    if (!area || Number.isNaN(n) || n <= 0) return null
    return toHa(n, unit)
  })()

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-[8vh]">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-[480px] rounded-2xl border border-white/12 bg-ink-900 p-6 shadow-2xl fade-up">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-neutral-50">Upload Parcel</h3>
            <p className="mt-0.5 text-xs text-mist">Add a new parcel — it appears instantly in list & map</p>
          </div>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-mist hover:text-neutral-100"><X className="h-4 w-4" /></button>
        </div>

        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-mist">Parcel ID (Khasra) *</span>
            <input autoFocus value={parcelId} onChange={(e) => { setParcelId(e.target.value); setErr(null) }} placeholder="e.g. 142/3" className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm text-neutral-100 placeholder:text-mist/60 focus:border-white/20 focus:outline-none" />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-mist">Owner Name *</span>
            <input value={owner} onChange={(e) => { setOwner(e.target.value); setErr(null) }} placeholder="e.g. Ramesh Singh" className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm text-neutral-100 placeholder:text-mist/60 focus:border-white/20 focus:outline-none" />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-mist">Land Area *</span>
            <div className="mt-1.5 flex gap-2">
              <input type="number" min={0} step="any" value={area} onChange={(e) => { setArea(e.target.value); setErr(null) }} placeholder="e.g. 2.5" className="flex-1 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm text-neutral-100 placeholder:text-mist/60 focus:border-white/20 focus:outline-none" />
              <select value={unit} onChange={(e) => setUnit(e.target.value as AreaUnit)} className="w-[160px] rounded-lg border border-white/10 bg-ink-800 px-3 py-2.5 text-sm text-neutral-100 focus:border-white/20 focus:outline-none">
                {AREA_UNITS.map((u) => <option key={u} value={u} className="bg-ink-900">{AREA_UNIT_LABELS[u]}</option>)}
              </select>
            </div>
            {previewHa !== null && <div className="mt-1.5 text-[11px] text-mist">≈ {previewHa.toFixed(4)} ha</div>}
          </label>

          {err && <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300">{err}</div>}
        </div>

        <div className="mt-6 flex gap-3">
          <button onClick={onClose} className="flex-1 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-2.5 text-sm font-semibold text-neutral-200 hover:bg-white/[0.06]">Cancel</button>
          <button onClick={handleSubmit} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-black hover:bg-neutral-100"> <Upload className="h-4 w-4" /> Add Parcel</button>
        </div>
      </div>
    </div>
  )
}

function FilterChip({ active, onClick, label, color }: { active: boolean; onClick: () => void; label: string; color?: string }) {
  return (
    <button
      onClick={onClick}
      className={cx('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors', active ? 'border-brand/40 bg-brand/12 text-neutral-50' : 'border-white/10 bg-white/[0.02] text-mist hover:text-neutral-200')}
    >
      {color && <span className="h-2 w-2 rounded-full" style={{ background: color }} />}
      {label}
    </button>
  )
}

function MiniStat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="text-right">
      <div className="font-display text-base font-extrabold tabnum" style={{ color: color ?? '#f1f5f9' }}>{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-mist">{label}</div>
    </div>
  )
}

function Field({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-mist">{icon}{label}</div>
      <div className="mt-0.5 truncate text-[13px] font-medium capitalize text-neutral-200" title={value}>{value}</div>
    </div>
  )
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-mist">{k}</span>
      <span className={cx('tabnum', strong ? 'font-display text-base font-extrabold text-brand' : 'font-semibold text-neutral-200')}>{v}</span>
    </div>
  )
}

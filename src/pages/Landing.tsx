import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import {
  Radar, ScanText, Route as RouteIcon, ShieldAlert, Satellite, Gavel,
  ArrowRight, ArrowUpRight, Waypoints, Boxes, Zap, Check, CheckCircle2,
  TrendingUp, MapPin, Landmark, Sparkles, Search, Play, Box, Mountain, Layers,
  Maximize2, X, Compass, Share2, BarChart3, Languages, FileText, BookOpen,
  GraduationCap, Headphones, Users, Building2, ShieldCheck, Clock3, IndianRupee,
  Mail, Phone,
} from 'lucide-react'
import { parcels, riskByParcel, awardForParcel, riskDistribution } from '@/lib/seed'
import { inrFull } from '@/lib/format'
import { ha } from '@/lib/format'

const NAV_LINKS: { label: string; href: string }[] = [
  { label: 'Platform', href: '#platform' },
  { label: 'Solutions', href: '#solutions' },
  { label: 'Resources', href: '#resources' },
  { label: 'Use Cases', href: '#use-cases' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About Us', href: '#about' },
]

const FEATURES = [
  'Real-Time Parcel Intelligence',
  'End-to-End Acquisition Workflow',
  'Legal & Ownership Verification',
  'Compensation & Disbursement',
  'AI Risk & Impact Assessment',
]

const GOV_STATS = [
  { v: '2.4M+', l: 'Parcels Managed' },
  { v: '1.28L+', l: 'Acquisitions' },
  { v: '24', l: 'States Covered' },
  { v: '98.6%', l: 'Data Accuracy' },
]

const LEGEND = [
  { t: 'Government Land', c: '#38bdf8' },
  { t: 'Private Land', c: '#a78bfa' },
  { t: 'Under Acquisition', c: '#fbbf24' },
  { t: 'Acquired', c: '#34d399' },
  { t: 'Railway Corridor', c: '#f87171' },
  { t: 'Highway Corridor', c: '#fb923c' },
  { t: 'Water Bodies', c: '#22d3ee' },
]

const PROGRESS = [
  { t: 'Survey', n: '12,843' },
  { t: 'Notification', n: '8,671' },
  { t: 'Objection', n: '2,143' },
  { t: 'Award', n: '5,287' },
  { t: 'Possession', n: '3,921' },
  { t: 'Completed', n: '1,256' },
]

const WORKFLOW = [
  { n: '01', t: 'Corridor Alignment', d: 'Match project corridors against thousands of cadastral plots.', icon: RouteIcon },
  { n: '02', t: 'Indic Deed OCR', d: 'Automated extraction with ownership cross-checks & field survey.', icon: ScanText },
  { n: '03', t: 'Statutory Hearings', d: 'Notices, public hearings and valuations within 30-day SLAs.', icon: Gavel },
  { n: '04', t: 'Compensation Award', d: 'Direct DBT settlement under strict 30-day compensation SLAs.', icon: Landmark },
  { n: '05', t: 'Satellite & Field Audit', d: 'Possession logged; satellite monitoring detects encroachment.', icon: Satellite },
]

const SOLUTIONS = [
  { icon: RouteIcon, title: 'Highways & Expressways', desc: 'NH-44 style corridor planning — 42 parcels mapped in Sonipat with SIA, notices and DBT in one tower.', bullets: ['Corridor overlay', 'Khasra auto-tagging', '30-day SLA clock'] },
  { icon: Waypoints, title: 'Rail & DFCC', desc: 'Western DFC Rewari link pattern — linear acquisition across villages with joint survey sync.', bullets: ['Chainage ↔ parcel', 'Joint-measurement', 'Block-wise awards'] },
  { icon: Zap, title: 'Power & Solar Parks', desc: 'Grid and 500 MW solar footprint — barren + agricultural mix with circle-rate multipliers.', bullets: ['Land-use filter', 'Multiplier engine', 'Solatium calc'] },
  { icon: Boxes, title: 'Industrial Clusters', desc: 'IMC Kharkhoda 903 ha playbook — large-block pooling, encroachment watch via satellite.', bullets: ['Bulk onboarding', 'Encroachment alerts', 'Title transfer'] },
]

const RESOURCES = [
  { icon: FileText, title: 'Documentation', desc: 'API refs for parcels, deeds, stages, risk and DBT webhooks. OpenAPI + Postman.', cta: 'Read docs', href: '#resources' },
  { icon: BookOpen, title: 'Implementation Guides', desc: 'RFCTLARR 12-stage checklist, SIA templates, valuation & solatium worked examples.', cta: 'View guides', href: '#resources' },
  { icon: GraduationCap, title: 'Training & Onboarding', desc: 'Patwari → SDM role tracks, Indic OCR tuning, field-app walkthroughs.', cta: 'Start learning', href: '#resources' },
  { icon: Headphones, title: 'Support & SLA', desc: '24×5 helpdesk, 99.5% uptime, 1-hour P1 response. Dedicated CSM on Scale+.', cta: 'Contact support', href: '#resources' },
]

const USE_CASES = [
  { k: 'NH-44 Delhi–Panipat', place: 'Sonipat, Haryana · 42 parcels', metric: '168d avg cycle', sub: 'SIA → Award → DBT', desc: 'Live corridor in this demo: cadastral grid, multilingual deeds (Hindi/Urdu/Punjabi), hearings and satellite Stage-12 monitor.', color: '#ffffff' },
  { k: 'WDFC Rewari Link', place: 'Rewari, Haryana · 214 parcels', metric: '40% litigation ↓', sub: 'Risk engine', desc: 'Rail corridor bottleneck solved: 7-factor risk flags disputed khasras before notice, hearings tracked to “resolved”.', color: '#d4d4d4' },
  { k: 'IMC Kharkhoda', place: 'Kharkhoda, Haryana · 168 parcels', metric: '₹15,000 Cr unlocked', sub: 'Compensation', desc: 'Industrial pooling: bulk awards, 30-day DBT, possession logged and audited from space for encroachment.', color: '#8f8f8f' },
]

const PRICING = [
  {
    name: 'Starter', price: '₹49,999', period: '/month', note: 'billed annually · ₹5.4L/year', badge: null,
    for: '1 district · up to 5,000 parcels', features: ['GIS parcel map + corridor', 'Indic OCR (95% Hindi/Urdu)', '12-stage tracker + SLAs', 'Email support (24h)'], cta: 'Start free trial', highlight: false,
  },
  {
    name: 'Scale', price: '₹1,49,999', period: '/month', note: 'billed annually · ₹16.2L/year', badge: 'Most popular',
    for: 'Up to 5 districts · 50,000 parcels', features: ['Everything in Starter', '7-factor risk engine + alerts', 'Compensation & DBT ledger', 'Hearings + satellite audit', 'Priority support (4h) + CSM'], cta: 'Request demo', highlight: true,
  },
  {
    name: 'Enterprise', price: 'Custom', period: '', note: 'NIP-scale · 24 states', badge: null,
    for: 'Unlimited districts & parcels', features: ['Self-host / air-gapped', 'Bhashini + Gemini private', 'PFMS/IFMS + eOffice integration', '99.9% SLA · SSO · Audit log', 'On-site training + RFP help'], cta: 'Contact sales', highlight: false,
  },
]

const TEAM = [
  { name: 'Mayank Joshi', role: 'Product & GIS' },
  { name: 'Aditya Kumar', role: 'AI / OCR Engine' },
  { name: 'Aditya Kumar Singh', role: 'Backend & DBT' },
  { name: 'Tanmay Prakash', role: 'Frontend & Maps' },
]

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
      <div className="font-display text-3xl font-extrabold tabnum text-white">{value}</div>
      <div className="mt-1 text-sm text-mist">{label}</div>
    </div>
  )
}

function Capability({ icon, title, desc }: { icon: ReactNode; title: string; desc: string }) {
  return (
    <div className="card card-hover group relative overflow-hidden p-6">
      <div className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-white">{icon}</div>
      <h3 className="mt-4 font-display text-base font-bold text-neutral-100">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-mist">{desc}</p>
    </div>
  )
}

export default function Landing() {
  const navigate = useNavigate()
  const [activeHash, setActiveHash] = useState('#platform')
  const [landingQ, setLandingQ] = useState('')
  const [landingOpen, setLandingOpen] = useState(false)
  const landingRef = useRef<HTMLDivElement>(null)
  const landingResults = useMemo(() => {
    const q = landingQ.trim().toLowerCase()
    if (!q) return []
    return parcels.filter((p) => `${p.parcelNumber} ${p.ownerName}`.toLowerCase().includes(q)).slice(0, 6)
  }, [landingQ])

  useEffect(() => {
    if (!landingOpen) return
    const onDown = (e: MouseEvent) => { if (landingRef.current && !landingRef.current.contains(e.target as Node)) setLandingOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setLandingOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [landingOpen])
  const heroParcel =
    parcels.find((p) => awardForParcel(p.id) && p.currentStage >= 8 && p.status !== 'disputed' && p.riskLevel !== 'critical') ??
    parcels.find((p) => awardForParcel(p.id)) ??
    parcels[0]
  const heroAward = awardForParcel(heroParcel.id)
  const heroRisk = riskByParcel[heroParcel.id]
  const acqPct = Math.round((heroParcel.currentStage / 12) * 100)
  const riskScore = Math.round(heroRisk.overall * 100)

  const rd = riskDistribution()
  const total = parcels.length
  const highN = (rd.find((r) => r.level === 'high')?.count ?? 0) + (rd.find((r) => r.level === 'critical')?.count ?? 0)
  const medN = rd.find((r) => r.level === 'medium')?.count ?? 0
  const lowN = rd.find((r) => r.level === 'low')?.count ?? 0
  const riskPie = [
    { name: 'High Risk', value: Math.round((highN / total) * 100), color: '#f43f5e' },
    { name: 'Medium Risk', value: Math.round((medN / total) * 100), color: '#fbbf24' },
    { name: 'Low Risk', value: Math.round((lowN / total) * 100), color: '#34d399' },
  ]

  useEffect(() => {
    const ids = ['platform', 'solutions', 'resources', 'use-cases', 'pricing', 'about', 'problem', 'workflow', 'impact', 'market']
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    if (!els.length) return
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setActiveHash(`#${visible.target.id}`)
      },
      { rootMargin: '-56px 0px -60% 0px', threshold: [0, 0.25, 0.5, 1] },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    const el = document.querySelector(href) as HTMLElement | null
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - 56
    window.scrollTo({ top, behavior: 'smooth' })
    history.replaceState(null, '', href)
    setActiveHash(href)
  }

  return (
    <div className="min-h-screen bg-black text-neutral-200">
      {/* NAV */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-black/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1500px] items-center gap-3 px-5">
          <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/20 bg-white/5">
              <Radar className="h-4 w-4 text-white" />
            </span>
            <span className="font-display text-[15px] font-extrabold tracking-tight text-white">GodijiCodes</span>
          </a>
          <nav className="ml-8 hidden items-center gap-6 text-[13px] lg:flex" aria-label="Primary">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => handleNav(e, l.href)}
                aria-current={activeHash === l.href ? 'page' : undefined}
                className={`transition-colors hover:text-neutral-100 ${activeHash === l.href ? 'font-semibold text-white' : 'text-mist'}`}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <button aria-label="Search" className="grid h-8 w-8 place-items-center rounded-lg text-mist hover:text-neutral-100"><Search className="h-4 w-4" /></button>
            <Link to="/app/dashboard" className="hidden text-[13px] font-semibold text-neutral-200 hover:text-white sm:block">Sign In</Link>
            <Link to="/app/dashboard" className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-[13px] font-bold text-black transition-transform hover:scale-[1.03]">
              Request Demo
            </Link>
          </div>
        </div>
      </header>

      {/* IMMERSIVE HERO */}
      <section className="relative h-[calc(100vh-3.5rem)] min-h-[840px] w-full overflow-hidden border-b border-white/8">
        {/* real satellite imagery of the corridor (Sonipat, Haryana), in colour */}
        <img
          src="/satellite.jpg"
          alt="Satellite view of the NH-44 acquisition corridor"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ filter: 'saturate(1.12) contrast(1.05) brightness(0.9)' }}
        />
        <div className="pointer-events-none absolute inset-0 bg-black/25" />

        {/* left vertical map toolbar */}
        <div className="absolute left-4 top-1/2 hidden -translate-y-1/2 flex-col gap-1.5 rounded-xl border border-white/10 bg-black/60 p-1.5 backdrop-blur xl:flex">
          {[Layers, MapPin, Share2, BarChart3, Compass].map((Icon, i) => (
            <button key={i} className="grid h-8 w-8 place-items-center rounded-lg text-mist hover:bg-white/10 hover:text-neutral-100"><Icon className="h-4 w-4" /></button>
          ))}
        </div>

        {/* top search + view toggles */}
        <div className="absolute left-1/2 top-4 z-30 hidden w-[min(1400px,94vw)] -translate-x-1/2 items-start justify-between gap-3 md:flex">
          <div ref={landingRef} className="relative z-40 ml-[max(0px,calc(50%-700px))] w-[320px]">
            <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-black/70 px-3 py-2 backdrop-blur">
              <Search className="h-4 w-4 shrink-0 text-mist" />
              <input
                value={landingQ}
                onChange={(e) => { setLandingQ(e.target.value); setLandingOpen(true) }}
                onFocus={() => setLandingOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const q = landingQ.trim()
                    if (q) navigate(`/app/parcels?q=${encodeURIComponent(q)}`)
                  }
                }}
                placeholder="Search owner, khasra…"
                className="w-full bg-transparent text-[13px] text-neutral-200 placeholder:text-mist/70 focus:outline-none"
              />
              {landingQ && <button onClick={() => { setLandingQ(''); setLandingOpen(false) }} className="grid h-5 w-5 place-items-center rounded-md text-mist hover:text-neutral-200"><X className="h-3.5 w-3.5" /></button>}
            </div>
            {landingOpen && landingQ.trim() && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-white/12 bg-ink-900 shadow-2xl">
                {landingResults.length > 0 ? (
                  <div className="max-h-[280px] overflow-y-auto">
                    {landingResults.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => { setLandingOpen(false); navigate(`/app/parcels?parcel=${p.id}&q=${encodeURIComponent(p.parcelNumber)}`) }}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-white/[0.04]"
                      >
                        <span className="grid h-7 w-7 place-items-center rounded-md bg-white/[0.06] text-[10px] font-bold text-neutral-200">{p.parcelNumber.slice(0, 2)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold text-neutral-100">Khasra {p.parcelNumber} — {p.ownerName}</span>
                          <span className="block truncate text-[11px] text-mist">{p.village} · {ha(p.areaHa)}</span>
                        </span>
                      </button>
                    ))}
                    <button onClick={() => navigate(`/app/parcels?q=${encodeURIComponent(landingQ.trim())}`)} className="flex w-full items-center justify-between border-t border-white/8 px-3 py-2.5 text-[12px] font-semibold text-white hover:bg-white/[0.04]">View all matches in Parcel Intelligence <ArrowRight className="h-3.5 w-3.5" /></button>
                  </div>
                ) : (
                  <div className="px-4 py-6 text-center">
                    <div className="text-sm text-neutral-300">No parcels match “{landingQ.trim()}”</div>
                    <div className="mt-1 text-xs text-mist">Try owner name or khasra e.g. {parcels[0].ownerName.split(' ')[0]} or {parcels[0].parcelNumber}</div>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="mr-[max(0px,calc(50%-700px))] flex items-center gap-1 rounded-xl border border-white/12 bg-black/70 p-1 backdrop-blur">
            {[{ i: Box, l: '3D' }, { i: Satellite, l: 'Satellite', on: true }, { i: Layers, l: 'Hybrid' }, { i: Mountain, l: 'Terrain' }].map((t) => (
              <button key={t.l} className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold ${t.on ? 'bg-white text-black' : 'text-mist hover:text-neutral-100'}`}>
                <t.i className="h-3.5 w-3.5" />{t.l}
              </button>
            ))}
            <button className="grid h-7 w-7 place-items-center rounded-lg text-mist hover:text-neutral-100"><Maximize2 className="h-3.5 w-3.5" /></button>
          </div>
        </div>

        {/* LEFT hero panel */}
        <div className="absolute left-4 top-16 z-10 w-[min(440px,90vw)] rounded-2xl border border-white/10 bg-black/75 p-6 backdrop-blur-xl md:left-8 md:p-8">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-mist">
            <Sparkles className="h-3.5 w-3.5" /> Enterprise GIS Platform
          </div>
          <h1 className="mt-4 font-display text-[34px] font-extrabold leading-[1.05] tracking-tight text-white md:text-[46px]">
            National Land Acquisition & Management System
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-mist">
            A unified geospatial platform for real-time land acquisition, ownership verification, legal tracking,
            compensation management, and AI-driven decision support.
          </p>
          <div className="mt-5 space-y-2.5">
            {FEATURES.map((f) => (
              <div key={f} className="flex items-center gap-2.5 text-[13.5px] text-neutral-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-white" /> {f}
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/app/dashboard" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-black transition-transform hover:scale-[1.03]">
              Explore Platform <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/app/dashboard" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-neutral-100 hover:bg-white/[0.07]">
              <Play className="h-4 w-4" /> View Live Demo
            </Link>
          </div>
          <div className="mt-7 border-t border-white/10 pt-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">Trusted by Government Agencies</div>
            <div className="mt-3 grid grid-cols-4 gap-3">
              {GOV_STATS.map((s) => (
                <div key={s.l}>
                  <div className="font-display text-xl font-extrabold tabnum text-white">{s.v}</div>
                  <div className="mt-0.5 text-[10px] leading-tight text-mist">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT parcel overview card */}
        <div className="absolute right-4 top-16 z-10 hidden w-[300px] rounded-2xl border border-white/10 bg-black/80 backdrop-blur-xl lg:block md:right-8">
          <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
            <span className="text-[13px] font-bold text-white">Parcel Overview</span>
            <X className="h-4 w-4 text-mist" />
          </div>
          <div className="space-y-3 p-4 text-[12px]">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-mist">Parcel ID: {heroParcel.parcelNumber}</div>
              <div className="mt-0.5 text-[13px] font-semibold text-neutral-100">{heroParcel.ownerName}</div>
              <div className="text-[11px] text-mist">Village {heroParcel.village}, Tehsil {heroParcel.tehsil}</div>
            </div>
            <Line k="Legal Status" v={heroParcel.status === 'disputed' ? 'Disputed' : 'Clear'} />
            <div>
              <div className="flex items-center justify-between"><span className="text-mist">Acquisition Status</span><span className="font-semibold text-neutral-100">{acqPct}%</span></div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/8"><div className="h-full rounded-full bg-white" style={{ width: `${acqPct}%` }} /></div>
            </div>
            <div className="rounded-lg border border-white/8 bg-white/[0.02] p-2.5">
              <div className="flex items-center justify-between"><span className="text-mist">Compensation (₹)</span><span className="text-[10px] text-mist">Disbursed {heroAward?.paymentStatus === 'completed' ? '100' : '45'}%</span></div>
              <div className="mt-0.5 font-display text-base font-extrabold tabnum text-white">{heroAward ? inrFull(heroAward.awardedAmount) : '—'}</div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/8 bg-white/[0.02] p-2.5">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-mist">AI Risk Score</div>
                <div className="mt-0.5 text-[11px] font-semibold capitalize text-neutral-200">{heroRisk.level} Risk</div>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-full border-2 border-white/70 font-display text-sm font-extrabold text-white">{riskScore}</div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Line k="Land Use" v={heroParcel.landUse} />
              <Line k="Zone Type" v="Semi-Urban" />
            </div>
            <Link to="/app/parcels" className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[12px] font-semibold text-neutral-100 hover:bg-white/[0.07]">
              View Complete Record <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* BOTTOM floating cards */}
        <div className="absolute bottom-4 left-4 right-4 z-10 hidden items-end justify-between gap-4 xl:flex">
          {/* Legend */}
          <div className="w-52 rounded-2xl border border-white/10 bg-black/75 p-4 backdrop-blur-xl">
            <div className="mb-2.5 text-[12px] font-bold text-white">Legend</div>
            <div className="grid grid-cols-1 gap-1.5">
              {LEGEND.map((l) => (
                <div key={l.t} className="flex items-center gap-2 text-[11px] text-mist">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: l.c }} /> {l.t}
                </div>
              ))}
            </div>
          </div>

          {/* Progress */}
          <div className="max-w-lg flex-1 rounded-2xl border border-white/10 bg-black/75 p-4 backdrop-blur-xl">
            <div className="mb-3 text-[12px] font-bold text-white">Acquisition Progress Overview</div>
            <div className="flex items-center justify-between">
              {PROGRESS.map((p, i) => (
                <div key={p.t} className="flex flex-1 items-center">
                  <div className="flex flex-col items-center gap-1 text-center">
                    <div className={`grid h-6 w-6 place-items-center rounded-full ${i < 5 ? 'bg-white text-black' : 'border border-white/30 text-mist'}`}>
                      {i < 5 ? <Check className="h-3.5 w-3.5" /> : <span className="text-[10px]">{i + 1}</span>}
                    </div>
                    <div className="font-display text-[13px] font-extrabold tabnum text-white">{p.n}</div>
                    <div className="text-[9px] text-mist">{p.t}</div>
                  </div>
                  {i < PROGRESS.length - 1 && <div className="mx-1 h-px flex-1 bg-white/15" />}
                </div>
              ))}
            </div>
          </div>

          {/* Risk donut */}
          <div className="w-64 rounded-2xl border border-white/10 bg-black/75 p-4 backdrop-blur-xl">
            <div className="mb-1 text-[12px] font-bold text-white">AI Risk Analysis</div>
            <div className="flex items-center gap-3">
              <div className="relative h-20 w-20 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={riskPie} dataKey="value" innerRadius={26} outerRadius={38} paddingAngle={2} stroke="none">
                      {riskPie.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-1.5">
                {riskPie.map((r) => (
                  <div key={r.name} className="flex items-center gap-2 text-[11px]">
                    <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />
                    <span className="text-mist">{r.name}</span>
                    <span className="ml-auto font-semibold tabnum text-neutral-100">{r.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Marketing sections below the fold ── */}
      <div className="grid-overlay">
        {/* Problem */}
        <section id="problem" className="mx-auto max-w-6xl px-5 py-16">
          <div className="max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">The Problem</div>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-neutral-100">Land acquisition is the silent tax on India's infrastructure.</h2>
            <p className="mt-3 text-mist">Over 1,800 national infrastructure projects face severe execution bottlenecks — and land acquisition drives the majority of multi-year delays.</p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat value="₹4.9L Cr" label="Cumulative cost overruns" />
            <Stat value="60%" label="Delays caused by land issues" />
            <Stat value="30%" label="Compensation SLA breaches" />
            <Stat value="1,800+" label="Projects bottlenecked" />
          </div>
        </section>

        {/* Capabilities */}
        <section id="platform" className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">
            <Sparkles className="h-3.5 w-3.5" /> Platform Capabilities
          </div>
          <h2 className="mt-2 max-w-2xl font-display text-3xl font-extrabold text-neutral-100">Five integrated capabilities for transparent land governance.</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Capability icon={<MapPin className="h-5 w-5" />} title="GIS Parcel Intelligence" desc="Sub-meter cadastral boundaries with project corridor overlay and spatial querying at scale." />
            <Capability icon={<Languages className="h-5 w-5" />} title="Indic Document AI" desc="95% accurate multilingual extraction of regional deeds — Hindi, Urdu, Punjabi, Tamil and more." />
            <Capability icon={<RouteIcon className="h-5 w-5" />} title="Statutory Workflow Engine" desc="Automated legal notices, public hearings and award management across a 12-stage lifecycle." />
            <Capability icon={<ShieldAlert className="h-5 w-5" />} title="Dynamic Risk Scoring" desc="A 7-factor calibrated model predicts acquisition delay before it happens — with explainable drivers." />
            <Capability icon={<Satellite className="h-5 w-5" />} title="Citizen & Field Audit" desc="Public survey search and satellite verification to detect encroachment post-handover." />
            <Capability icon={<Landmark className="h-5 w-5" />} title="Compensation & DBT" desc="Circle-rate valuation, solatium and direct benefit transfer under a strict 30-day SLA." />
          </div>
        </section>

        {/* Workflow */}
        <section id="workflow" className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">End-to-End Operational Workflow</div>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-neutral-100">A standardized 12-stage lifecycle.</h2>
            </div>
            <p className="max-w-sm text-sm text-mist">Connecting people, processes and technology across every administrative milestone — from alignment to satellite monitoring.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3 lg:grid-cols-5">
            {WORKFLOW.map((w) => (
              <div key={w.n} className="card relative p-5">
                <div className="font-display text-2xl font-extrabold text-white/10">{w.n}</div>
                <w.icon className="mt-2 h-6 w-6 text-white" />
                <h3 className="mt-3 text-sm font-bold text-neutral-100">{w.t}</h3>
                <p className="mt-1 text-xs leading-relaxed text-mist">{w.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SOLUTIONS */}
        <section id="solutions" className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">
            <Layers className="h-3.5 w-3.5" /> Solutions
          </div>
          <div className="mt-2 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-2xl font-display text-3xl font-extrabold text-neutral-100">Built for every land-intensive corridor.</h2>
            <p className="max-w-sm text-sm text-mist">One tower, four archetypes — highways, rail, power and industrial clusters share the same 12-stage engine.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {SOLUTIONS.map((s) => (
              <div key={s.title} className="card p-6">
                <div className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-white"><s.icon className="h-5 w-5" /></div>
                <h3 className="mt-4 font-display text-[15px] font-bold text-neutral-100">{s.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-mist">{s.desc}</p>
                <div className="mt-4 space-y-1.5">
                  {s.bullets.map((b) => (
                    <div key={b} className="flex items-center gap-1.5 text-xs text-neutral-300"><Check className="h-3 w-3 text-white/70" />{b}</div>
                  ))}
                </div>
                <Link to="/app/parcels" className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-white hover:gap-1.5">Explore <ArrowRight className="h-3 w-3" /></Link>
              </div>
            ))}
          </div>
        </section>

        {/* USE CASES */}
        <section id="use-cases" className="mx-auto max-w-6xl px-5 py-14">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">Use Cases</div>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-neutral-100">Three corridors, one playbook — proven in Haryana.</h2>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {USE_CASES.map((u) => (
              <div key={u.k} className="card relative overflow-hidden p-6">
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl opacity-10" style={{ background: u.color }} />
                <div className="text-xs font-semibold uppercase tracking-wider text-mist">{u.place}</div>
                <h3 className="mt-1 font-display text-lg font-bold text-neutral-100">{u.k}</h3>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-2xl font-extrabold text-white tabnum">{u.metric}</span>
                  <span className="text-xs text-mist">{u.sub}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-mist">{u.desc}</p>
                <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" /> Live in demo
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-center">
            <Link to="/app/dashboard" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-5 py-3 text-sm font-semibold text-neutral-100 hover:bg-white/[0.06]">
              Open live use case in Control Tower <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* RESOURCES */}
        <section id="resources" className="mx-auto max-w-6xl px-5 py-14">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">Resources</div>
          <div className="mt-2 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-xl font-display text-3xl font-extrabold text-neutral-100">Everything to ship a corridor in 90 days.</h2>
            <p className="max-w-sm text-sm text-mist">Docs, guides, training and support — from Patwari onboarding to PFMS integration.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {RESOURCES.map((r) => (
              <div key={r.title} className="card p-6">
                <div className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-white"><r.icon className="h-5 w-5" /></div>
                <h3 className="mt-4 text-sm font-bold text-neutral-100">{r.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-mist">{r.desc}</p>
                <a href={r.href} onClick={(e) => handleNav(e, r.href)} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-white hover:gap-1.5">{r.cta} <ArrowRight className="h-3 w-3" /></a>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3 flex items-center gap-3"><Clock3 className="h-4 w-4 text-mist" /><div><div className="text-xs font-semibold text-neutral-200">Avg. deployment 6 weeks</div><div className="text-xs text-mist">District → live tower</div></div></div>
            <div className="rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3 flex items-center gap-3"><ShieldCheck className="h-4 w-4 text-mist" /><div><div className="text-xs font-semibold text-neutral-200">RFCTLARR 2013-aligned</div><div className="text-xs text-mist">12-stage audit trail</div></div></div>
            <div className="rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3 flex items-center gap-3"><Users className="h-4 w-4 text-mist" /><div><div className="text-xs font-semibold text-neutral-200">Role-based access</div><div className="text-xs text-mist">Patwari · Tehsildar · SDM · LAO</div></div></div>
          </div>
        </section>

        {/* Impact */}
        <section id="impact" className="mx-auto max-w-6xl px-5 py-14">
          <div className="card relative overflow-hidden p-8 md:p-12">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">Technical Method → Measurable Impact</div>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-neutral-100">Explainable AI linked to spatial land records.</h2>
                <p className="mt-3 text-mist">Complex, disparate data becomes measurable outcomes — saving billions in potential infrastructure delay overruns.</p>
                <div className="mt-6 space-y-2.5">
                  {['Ownership 25% · Litigation 20% · Compensation SLA 15%', 'Explainable per-field OCR confidence (95–99%)', 'Auditable parcel graph across administrative hierarchies'].map((t) => (
                    <div key={t} className="flex items-start gap-2.5 text-sm text-neutral-300">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-white" /> {t}
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 self-center">
                {[{ v: '60%', l: 'faster record validation' }, { v: '40%', l: 'fewer legal disputes' }, { v: '100%', l: 'compensation transparency' }].map((m) => (
                  <div key={m.l} className="rounded-2xl border border-white/8 bg-white/[0.02] p-5 text-center">
                    <div className="font-display text-4xl font-extrabold text-white tabnum">{m.v}</div>
                    <div className="mt-1 text-xs text-mist">{m.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Market */}
        <section id="market" className="mx-auto max-w-6xl px-5 py-14">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">Public Sector Market Scope</div>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-neutral-100">A ₹111 lakh crore national pipeline.</h2>
              <p className="mt-3 text-mist">Land acquisition is 25–30% of initial capital expenditure. Digitizing this sector unlocks an estimated ₹15,000 crore in annual administrative efficiency and prevented litigation losses — with strong export potential across Asia and Africa.</p>
              <div className="mt-6 grid grid-cols-2 gap-4">
                <Stat value="₹111L Cr" label="National Infrastructure Pipeline" />
                <Stat value="₹15,000 Cr" label="Annual efficiency unlocked" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 self-center">
              {[
                { icon: <RouteIcon className="h-5 w-5" />, t: 'Highways & Expressways' },
                { icon: <Waypoints className="h-5 w-5" />, t: 'Dedicated Rail Corridors' },
                { icon: <Zap className="h-5 w-5" />, t: 'Power Grids & Solar' },
                { icon: <Boxes className="h-5 w-5" />, t: 'Industrial Dev & Ports' },
              ].map((s) => (
                <div key={s.t} className="card p-5">
                  <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-white">{s.icon}</div>
                  <div className="mt-3 text-sm font-bold text-neutral-100">{s.t}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section id="pricing" className="mx-auto max-w-6xl px-5 py-14">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-mist"><IndianRupee className="h-3 w-3" /> Transparent gov pricing</div>
            <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-extrabold text-neutral-100 md:text-4xl">Pricing that scales from one district to 24 states.</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-mist">Annual billing. GST extra. Self-host available on Enterprise. No parcel overage — ever.</p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {PRICING.map((tier) => (
              <div key={tier.name} className={`relative flex flex-col rounded-2xl border p-6 ${tier.highlight ? 'border-white/20 bg-white/[0.04] shadow-xl' : 'border-white/8 bg-white/[0.02]'}`}>
                {tier.badge && <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-black">{tier.badge}</div>}
                <div className="text-[13px] font-bold tracking-wider text-mist uppercase">{tier.name}</div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-extrabold text-white tabnum">{tier.price}</span>
                  <span className="text-sm text-mist">{tier.period}</span>
                </div>
                <div className="text-xs text-mist">{tier.note}</div>
                <div className="mt-3 text-xs font-medium text-neutral-300">{tier.for}</div>
                <div className="mt-5 space-y-2.5 border-t border-white/8 pt-5">
                  {tier.features.map((f) => (
                    <div key={f} className="flex items-start gap-2 text-[13px] text-neutral-300"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />{f}</div>
                  ))}
                </div>
                <Link to="/app/dashboard" className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-transform hover:scale-[1.02] ${tier.highlight ? 'bg-white text-black' : 'border border-white/12 bg-white/[0.02] text-neutral-100 hover:bg-white/[0.06]'}`}>
                  {tier.cta} <ArrowRight className="h-4 w-4" />
                </Link>
                {tier.name === 'Starter' && <div className="mt-3 text-center text-xs text-mist">14-day free trial · no card</div>}
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3 text-center text-xs text-mist">
            All plans include 12-stage lifecycle, multilingual deed import, and daily backups. <a href="#about" onClick={(e) => handleNav(e, '#about')} className="font-semibold text-neutral-200 hover:text-white">Talk to us</a> for RFP language, security DD and PFMS connectors.
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="card relative overflow-hidden p-10 text-center md:p-14">
            <TrendingUp className="mx-auto h-8 w-8 text-white" />
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold text-neutral-100 md:text-4xl">
              Land acquisition no longer needs to be the reason projects run late.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-mist">One unified digital control tower — from survey identification to post-handover satellite verification.</p>
            <Link to="/app/dashboard" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-black transition-transform hover:scale-[1.03]">
              Launch the Control Tower <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="mx-auto max-w-6xl px-5 py-14">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">About Us</div>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-neutral-100">Team GodijiCodes — building the national land tower.</h2>
              <p className="mt-3 text-sm leading-relaxed text-mist">We are four engineers who saw the same bottleneck in every field visit — paper deeds, scattered notices, missed SLAs. So we fused GIS, Indic AI and public-finance workflows into one audit-ready control tower. Sonipat is live today; 24 states tomorrow.</p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                {TEAM.map((m) => (
                  <div key={m.name} className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-3">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-white text-xs font-extrabold text-black">{m.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                    <div><div className="text-sm font-semibold text-neutral-100">{m.name}</div><div className="text-xs text-mist">{m.role}</div></div>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <a href="mailto:hello@godijicodes.in" className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs font-semibold text-neutral-200 hover:bg-white/[0.06]"><Mail className="h-3.5 w-3.5" />hello@godijicodes.in</a>
                <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-mist"><Phone className="h-3.5 w-3.5" />+91 98XXX XXXXX</span>
                <a href="https://github.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs font-semibold text-neutral-200 hover:bg-white/[0.06]">GitHub</a>
              </div>
            </div>
            <div className="space-y-3 self-center">
              <div className="card p-6">
                <div className="flex items-center gap-2 text-sm font-bold text-neutral-100"><Building2 className="h-4 w-4" /> Mission</div>
                <p className="mt-2 text-sm leading-relaxed text-mist">Transparent, time-bound acquisition that respects landowners and accelerates nation-building. Every notice, hearing, award and disbursement — explainable and on-chain of custody.</p>
              </div>
              <div className="card p-6">
                <div className="flex items-center gap-2 text-sm font-bold text-neutral-100"><ShieldCheck className="h-4 w-4" /> Values</div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg border border-white/8 bg-white/[0.02] p-3"><div className="text-xs font-bold text-white">Audit-first</div><div className="text-[11px] text-mist">Every stage signed</div></div>
                  <div className="rounded-lg border border-white/8 bg-white/[0.02] p-3"><div className="text-xs font-bold text-white">Indic-first</div><div className="text-[11px] text-mist">Hindi/Urdu ↑ Tamil next</div></div>
                  <div className="rounded-lg border border-white/8 bg-white/[0.02] p-3"><div className="text-xs font-bold text-white">Farmer-first</div><div className="text-[11px] text-mist">30-day pay guarantee</div></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-mist md:flex-row">
            <div className="flex items-center gap-2.5">
              <div className="grid h-8 w-8 place-items-center rounded-lg border border-white/20 bg-white/5"><Radar className="h-4 w-4 text-white" /></div>
              <span>National Land Acquisition & Management System — by <span className="font-semibold text-neutral-300">Team GodijiCodes</span></span>
            </div>
            <div className="text-mist/70">Mayank Joshi · Aditya Kumar · Aditya Kumar Singh · Tanmay Prakash</div>
          </div>
        </footer>
      </div>
    </div>
  )
}

function Line({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-mist">{k}</span>
      <span className="font-semibold capitalize text-neutral-100">{v}</span>
    </div>
  )
}

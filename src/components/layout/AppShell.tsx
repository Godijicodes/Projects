import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Map, ScanText, ShieldAlert, Banknote, Gavel, Satellite,
  Bell, Search, ChevronDown, Menu, X, Radar, CircleDot, Check, ArrowLeft, Home,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cx } from '@/lib/format'
import { projects, stats } from '@/lib/seed'
import type { Project } from '@/lib/types'

const NAV = [
  { to: '/app/dashboard', label: 'Control Tower', icon: LayoutDashboard },
  { to: '/app/parcels', label: 'Parcels', icon: Map },
  { to: '/app/documents', label: 'Indic Doc AI', icon: ScanText },
  { to: '/app/risk', label: 'Risk Engine', icon: ShieldAlert },
  { to: '/app/compensation', label: 'Compensation', icon: Banknote },
  { to: '/app/hearings', label: 'Hearings', icon: Gavel },
  { to: '/app/audit', label: 'Satellite Audit', icon: Satellite },
]

function Brand() {
  return (
    <div className="flex items-center gap-3 px-1">
      <div className="relative grid h-10 w-10 place-items-center rounded-xl border border-brand/30 bg-brand/10">
        <Radar className="h-5 w-5 text-brand" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-white live-dot" />
      </div>
      <div className="leading-tight">
        <div className="font-display text-[15px] font-bold text-neutral-100">Bhoomi</div>
        <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist">
          Control Tower
        </div>
      </div>
    </div>
  )
}

function projectBadge(p: Project) {
  return p.shortName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
}

function ProjectSwitcher() {
  const [activeId, setActiveId] = useState<string>(() => {
    try { return localStorage.getItem('bhoomi_active_project') ?? projects[0].id } catch { return projects[0].id }
  })
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const prj = projects.find((p) => p.id === activeId) ?? projects[0]

  useEffect(() => {
    try { localStorage.setItem('bhoomi_active_project', activeId) } catch {}
  }, [activeId])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div ref={ref} className="relative rounded-xl border border-white/8 bg-white/[0.02] p-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-mist">Active Project</span>
        <button
          aria-label="Switch project"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="grid h-6 w-6 place-items-center rounded-md border border-white/10 bg-white/[0.03] text-mist transition-colors hover:bg-white/[0.06] hover:text-neutral-200"
        >
          <ChevronDown className={cx('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />
        </button>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-brand/15 text-[10px] font-bold text-brand">{projectBadge(prj)}</span>
        <div className="min-w-0">
          <div className="truncate text-[13px] font-semibold text-neutral-200">{prj.shortName}</div>
          <div className="text-[10px] text-mist">{prj.totalParcels} parcels · {prj.totalAreaHa} ha · {prj.sector}</div>
        </div>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-white/12 bg-ink-900 shadow-2xl">
          {projects.map((p) => {
            const active = p.id === activeId
            return (
              <button
                key={p.id}
                onClick={() => { setActiveId(p.id); setOpen(false) }}
                className={cx('flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors', active ? 'bg-brand/10' : 'hover:bg-white/[0.04]')}
              >
                <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-md text-[10px] font-bold', active ? 'bg-brand/20 text-brand' : 'bg-white/[0.06] text-mist')}>{projectBadge(p)}</span>
                <div className="min-w-0 flex-1">
                  <div className={cx('truncate text-[13px] font-semibold', active ? 'text-neutral-50' : 'text-neutral-200')}>{p.shortName}</div>
                  <div className="truncate text-[10px] text-mist">{p.sector} · {p.totalParcels} parcels · {p.totalAreaHa} ha</div>
                </div>
                <span className={cx('grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px]', active ? 'border-white/20 bg-white text-black' : 'border-white/10 text-transparent')}>
                  <Check className="h-3 w-3" />
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SidebarInner({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-5 p-4">
      <Brand />

      <ProjectSwitcher />

      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cx(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand/10 text-neutral-50'
                  : 'text-mist hover:bg-white/[0.04] hover:text-neutral-200',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand" />
                )}
                <item.icon className={cx('h-[18px] w-[18px]', isActive ? 'text-brand' : 'text-mist group-hover:text-neutral-300')} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="h-px bg-white/10" />

      <Link
        to="/"
        onClick={onNavigate}
        className="group flex items-center justify-between rounded-xl border border-white/12 bg-white px-3.5 py-3 text-sm font-bold text-black shadow-sm transition-all hover:bg-neutral-100 hover:shadow-md active:scale-[0.98]"
      >
        <span className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-black text-white">
            <Home className="h-3.5 w-3.5" />
          </span>
          Go to Home
        </span>
        <ArrowLeft className="h-4 w-4 rotate-180 transition-transform group-hover:translate-x-0.5" />
      </Link>

      <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-white">
          <CircleDot className="h-3.5 w-3.5" />
          Live sync active
        </div>
        <div className="mt-1 text-[11px] text-mist">
          {stats.totalParcels} parcels · {stats.slaBreaches} SLA breaches
        </div>
        <div className="mt-2 text-[10px] text-mist/70">v1.0 · GodijiCodes</div>
      </div>
    </div>
  )
}

const TITLES: Record<string, { eyebrow: string; title: string }> = {
  '/app/dashboard': { eyebrow: 'Operations', title: 'National Control Tower' },
  '/app/parcels': { eyebrow: 'Cadastre', title: 'Parcel Intelligence' },
  '/app/documents': { eyebrow: 'AI', title: 'Indic Document Extraction' },
  '/app/risk': { eyebrow: 'Analytics', title: 'Dynamic Risk Engine' },
  '/app/compensation': { eyebrow: 'Finance', title: 'Compensation & Payments' },
  '/app/hearings': { eyebrow: 'Statutory', title: 'Public Hearings' },
  '/app/audit': { eyebrow: 'Verification', title: 'Satellite & Field Audit' },
}

type Notif = { id: string; title: string; sub: string; time: string; icon: typeof Bell; color: string; unread: boolean }

const FAKE_NOTIFS: Notif[] = [
  { id: 'n1', title: 'New parcel added — Khasra 142/3', sub: 'Owner R. Singh · 2.1 ha · Village Kundli', time: '2m ago', icon: Map, color: '#38bdf8', unread: true },
  { id: 'n2', title: 'Compensation disbursed — ₹18.4 L', sub: 'DBT ref DBT/2026/48210 · Khasra 210/1 awarded', time: 'just now', icon: Banknote, color: '#34d399', unread: true },
  { id: 'n3', title: 'Satellite flagged encroachment', sub: 'Khasra 89/2 · new construction inside notified boundary', time: '1h ago', icon: Satellite, color: '#a78bfa', unread: true },
  { id: 'n4', title: 'Risk escalated to High — Khasra 45/4', sub: 'Drivers: Litigation · Area Discrepancy · 12d SLA breach', time: '3h ago', icon: ShieldAlert, color: '#f43f5e', unread: true },
  { id: 'n5', title: 'Objection window closing', sub: '12 parcels in SIA stage · 3 days left · Sonipat', time: '5h ago', icon: Gavel, color: '#fb923c', unread: true },
  { id: 'n6', title: 'Document verified — Sale Deed', sub: 'Hindi OCR 97.2% · Jamabandi cross-checked · Patwari M. Dahiya', time: '1d ago', icon: ScanText, color: '#2dd4bf', unread: false },
]

function NotificationsBell() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Notif[]>(FAKE_NOTIFS)
  const ref = useRef<HTMLDivElement>(null)
  const unread = items.filter((n) => n.unread).length

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        aria-label="Notifications"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
        className="relative grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-mist transition-colors hover:bg-white/[0.04] hover:text-neutral-200"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-white live-dot" />}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 w-[360px] max-w-[92vw] overflow-hidden rounded-xl border border-white/12 bg-ink-900 shadow-2xl fade-up">
          <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-bold text-neutral-50">Notifications</span>
              {unread > 0 && <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold leading-none text-black tabnum">{unread}</span>}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setItems((prev) => prev.map((n) => ({ ...n, unread: false })))} className="text-[11px] font-semibold text-mist hover:text-neutral-200">Mark all read</button>
              <span className="h-3 w-px bg-white/10" />
              <button onClick={() => setItems([])} className="text-[11px] font-semibold text-mist hover:text-neutral-200">Clear all</button>
            </div>
          </div>
          <div className="max-h-[380px] overflow-y-auto">
            {items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-mist"><Bell className="h-4 w-4" /></div>
                <div className="text-sm font-semibold text-neutral-200">All caught up</div>
                <div className="text-xs text-mist">No new notifications</div>
              </div>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setItems((prev) => prev.map((x) => x.id === n.id ? { ...x, unread: false } : x))}
                  className="flex w-full items-start gap-3 border-b border-white/5 px-4 py-3 text-left transition-colors hover:bg-white/[0.03]"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/10" style={{ color: n.color, background: `${n.color}18` }}><n.icon className="h-3.5 w-3.5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium leading-tight text-neutral-100">{n.title}</span>
                    <span className="mt-0.5 block text-[11px] leading-tight text-mist">{n.sub}</span>
                    <span className="mt-1 block text-[10px] text-mist/70">{n.time}</span>
                  </span>
                  {n.unread && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white" />}
                </button>
              ))
            )}
          </div>
          <div className="flex items-center justify-between border-t border-white/8 bg-white/[0.02] px-4 py-2.5 text-[11px]">
            <span className="text-mist">{items.length} notifications · purely visual demo</span>
            <span className="text-mist/60">resets on refresh</span>
          </div>
        </div>
      )}
    </div>
  )
}

function Header({ onMenu }: { onMenu: () => void }) {
  const { pathname } = useLocation()
  const meta = TITLES[pathname] ?? { eyebrow: 'Overview', title: 'Bhoomi' }
  return (
    <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-white/8 bg-ink-900/70 px-4 py-3 backdrop-blur-xl md:px-6">
      <button onClick={onMenu} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-mist lg:hidden">
        <Menu className="h-5 w-5" />
      </button>
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand/80">{meta.eyebrow}</div>
        <h1 className="font-display text-[17px] font-bold leading-tight text-neutral-100 md:text-xl">{meta.title}</h1>
      </div>
      <div className="ml-auto hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 md:flex">
        <Search className="h-4 w-4 text-mist" />
        <input
          placeholder="Search khasra, owner, village…"
          className="w-52 bg-transparent text-sm text-neutral-200 placeholder:text-mist/70 focus:outline-none"
        />
      </div>
      <NotificationsBell />
      <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.02] py-1.5 pl-1.5 pr-3">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-white text-[11px] font-bold text-ink-900">
          RM
        </span>
        <div className="hidden leading-tight sm:block">
          <div className="text-[12px] font-semibold text-neutral-200">R. Meena</div>
          <div className="text-[10px] text-mist">SDM · Sonipat</div>
        </div>
      </div>
    </header>
  )
}

export default function AppShell() {
  const [open, setOpen] = useState(false)
  return (
    <div className="app-backdrop min-h-screen text-neutral-200">
      <div className="grid-overlay flex min-h-screen">
        {/* Desktop sidebar */}
        <aside className="hidden w-[248px] shrink-0 border-r border-white/8 bg-ink-950/40 lg:block">
          <div className="sticky top-0 h-screen overflow-y-auto">
            <SidebarInner />
          </div>
        </aside>

        {/* Mobile drawer */}
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <aside className="absolute left-0 top-0 h-full w-[260px] border-r border-white/10 bg-ink-900 shadow-2xl">
              <button onClick={() => setOpen(false)} className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-lg text-mist">
                <X className="h-5 w-5" />
              </button>
              <SidebarInner onNavigate={() => setOpen(false)} />
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <Header onMenu={() => setOpen(true)} />
          <main className="flex-1 p-4 md:p-6">
            <div className="mx-auto max-w-[1400px]">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

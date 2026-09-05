import { useEffect, useMemo, useRef, useState } from 'react'
import { Plus, Minus, Maximize2 } from 'lucide-react'
import type { Parcel } from '@/lib/types'
import { STATUS_META, RISK_META } from '@/components/ui'
import { projects } from '@/lib/seed'

type ColorBy = 'status' | 'risk'

const W = 1000

function parcelColor(p: Parcel, colorBy: ColorBy): string {
  return colorBy === 'risk' ? RISK_META[p.riskLevel].color : STATUS_META[p.status].color
}

interface Projection {
  project: (c: number[]) => [number, number]
  W: number
  H: number
}

function useProjection(parcels: Parcel[]): Projection {
  return useMemo(() => {
    let minX = 180, minY = 90, maxX = -180, maxY = -90
    const scan = ([x, y]: number[]) => {
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
    for (const p of parcels) for (const ring of p.geometry.coordinates) for (const c of ring) scan(c)
    for (const c of projects[0].corridor.coordinates) scan(c)
    if (minX > maxX) { minX = 76.98; maxX = 77.06; minY = 28.94; maxY = 29.01 }
    const pad = 0.06
    const dx = (maxX - minX) || 1
    const dy = (maxY - minY) || 1
    minX -= dx * pad; maxX += dx * pad; minY -= dy * pad; maxY += dy * pad
    const midLat = (minY + maxY) / 2
    const lngScale = Math.cos((midLat * Math.PI) / 180)
    const spanX = (maxX - minX) * lngScale
    const spanY = maxY - minY
    const H = (W * spanY) / spanX
    const project = ([lng, lat]: number[]): [number, number] => [
      (((lng - minX) * lngScale) / spanX) * W,
      (1 - (lat - minY) / (maxY - minY)) * H,
    ]
    return { project, W, H }
  }, [parcels])
}

function polyPath(p: Parcel, project: Projection['project']): string {
  return p.geometry.coordinates
    .map((ring) => 'M' + ring.map((c) => project(c).map((n) => n.toFixed(1)).join(',')).join('L') + 'Z')
    .join(' ')
}

export default function ParcelMap({
  parcels,
  colorBy = 'status',
  selectedId,
  onSelect,
  showCorridor = true,
  controls = true,
  interactive = true,
  transparent = false,
  className,
}: {
  parcels: Parcel[]
  colorBy?: ColorBy
  selectedId?: string | null
  onSelect?: (id: string) => void
  showCorridor?: boolean
  controls?: boolean
  interactive?: boolean
  transparent?: boolean
  className?: string
}) {
  const { project, H } = useProjection(parcels)
  const svgRef = useRef<SVGSVGElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [view, setView] = useState({ k: 1, x: 0, y: 0 })
  const [animate, setAnimate] = useState(true)
  const [hover, setHover] = useState<{ p: Parcel; x: number; y: number } | null>(null)
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null)

  const corridorPath = useMemo(
    () => 'M' + projects[0].corridor.coordinates.map((c) => project(c).map((n) => n.toFixed(1)).join(',')).join('L'),
    [project],
  )

  // fit/reset
  const reset = () => { setAnimate(true); setView({ k: 1, x: 0, y: 0 }) }

  const toViewBox = (clientX: number, clientY: number) => {
    const rect = svgRef.current!.getBoundingClientRect()
    return [((clientX - rect.left) / rect.width) * W, ((clientY - rect.top) / rect.height) * H]
  }

  const zoomBy = (factor: number, cx?: number, cy?: number) => {
    setAnimate(true)
    setView((v) => {
      const k = Math.max(1, Math.min(9, v.k * factor))
      const px = cx ?? W / 2
      const py = cy ?? H / 2
      const x = px - (px - v.x) * (k / v.k)
      const y = py - (py - v.y) * (k / v.k)
      return { k, x, y }
    })
  }

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const [vx, vy] = toViewBox(e.clientX, e.clientY)
    zoomBy(e.deltaY < 0 ? 1.2 : 1 / 1.2, vx, vy)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    drag.current = { sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y }
    setAnimate(false)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const scaleX = W / rect.width
    const scaleY = H / rect.height
    setView((v) => ({ ...v, x: drag.current!.ox + (e.clientX - drag.current!.sx) * scaleX, y: drag.current!.oy + (e.clientY - drag.current!.sy) * scaleY }))
  }
  const onPointerUp = () => { drag.current = null }

  // recenter on external selection — but not on initial mount, so the first
  // paint shows the whole cadastral grid rather than zooming into one parcel.
  const firstRun = useRef(true)
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return }
    if (!selectedId) return
    const p = parcels.find((x) => x.id === selectedId)
    if (!p) return
    const [cx, cy] = project(p.centroid)
    const k = Math.max(view.k, 2.4)
    setAnimate(true)
    setView({ k, x: W / 2 - cx * k, y: H / 2 - cy * k })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  const dragging = !!drag.current

  return (
    <div ref={wrapRef} className={className} style={{ position: 'relative', overflow: 'hidden', background: transparent ? 'transparent' : '#050505' }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', cursor: interactive ? (dragging ? 'grabbing' : 'grab') : 'default', touchAction: 'none', pointerEvents: interactive ? 'auto' : 'none' }}
        onWheel={interactive ? onWheel : undefined}
        onPointerDown={interactive ? onPointerDown : undefined}
        onPointerMove={interactive ? onPointerMove : undefined}
        onPointerUp={interactive ? onPointerUp : undefined}
        onPointerLeave={interactive ? () => { onPointerUp(); setHover(null) } : undefined}
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          </pattern>
          <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.2" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {!transparent && <rect x={0} y={0} width={W} height={H} fill="url(#grid)" />}

        <g
          transform={`translate(${view.x} ${view.y}) scale(${view.k})`}
          style={{ transition: animate ? 'transform 0.55s cubic-bezier(0.22,1,0.36,1)' : 'none', pointerEvents: dragging ? 'none' : 'auto' }}
        >
          {/* corridor */}
          {showCorridor && (
            <>
              <path d={corridorPath} fill="none" stroke="#ffffff" strokeWidth={7} strokeOpacity={0.14} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" filter="url(#glow)" />
              <path d={corridorPath} fill="none" stroke="#e5e5e5" strokeWidth={2} strokeOpacity={0.9} strokeDasharray="5 7" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </>
          )}

          {/* parcels */}
          {parcels.map((p) => {
            const color = parcelColor(p, colorBy)
            const sel = selectedId === p.id
            const hov = hover?.p.id === p.id
            return (
              <path
                key={p.id}
                d={polyPath(p, project)}
                fill={color}
                fillOpacity={sel ? 0.62 : hov ? 0.5 : 0.26}
                stroke={color}
                strokeWidth={sel ? 2.4 : hov ? 1.8 : 1}
                strokeOpacity={0.95}
                vectorEffect="non-scaling-stroke"
                style={{ cursor: 'pointer', transition: 'fill-opacity 0.15s ease' }}
                onPointerEnter={(e) => setHover({ p, x: e.clientX, y: e.clientY })}
                onPointerMove={(e) => setHover({ p, x: e.clientX, y: e.clientY })}
                onPointerLeave={() => setHover((h) => (h?.p.id === p.id ? null : h))}
                onClick={() => onSelect?.(p.id)}
              />
            )
          })}
        </g>
      </svg>

      {/* zoom controls */}
      {controls && (
        <div style={{ position: 'absolute', right: 12, top: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[
            { icon: <Plus className="h-4 w-4" />, fn: () => zoomBy(1.4) },
            { icon: <Minus className="h-4 w-4" />, fn: () => zoomBy(1 / 1.4) },
            { icon: <Maximize2 className="h-4 w-4" />, fn: reset },
          ].map((b, i) => (
            <button
              key={i}
              onClick={b.fn}
              className="grid h-8 w-8 place-items-center rounded-lg border border-white/12 bg-ink-900/80 text-mist backdrop-blur transition-colors hover:bg-ink-700 hover:text-neutral-200"
            >
              {b.icon}
            </button>
          ))}
        </div>
      )}

      {/* attribution */}
      {controls && (
        <div style={{ position: 'absolute', right: 10, bottom: 6, fontSize: 9, color: 'rgba(255,255,255,0.32)' }}>
          Cadastral vector · Bhoomi GIS
        </div>
      )}

      {/* hover tooltip */}
      {hover && !dragging && (
        <HoverCard hover={hover} wrap={wrapRef.current} colorBy={colorBy} />
      )}
    </div>
  )
}

function HoverCard({ hover, wrap, colorBy }: { hover: { p: Parcel; x: number; y: number }; wrap: HTMLDivElement | null; colorBy: ColorBy }) {
  const p = hover.p
  const rect = wrap?.getBoundingClientRect()
  const left = rect ? Math.min(Math.max(hover.x - rect.left + 14, 8), rect.width - 190) : 0
  const top = rect ? Math.min(Math.max(hover.y - rect.top + 14, 8), rect.height - 96) : 0
  const color = colorBy === 'risk' ? RISK_META[p.riskLevel].color : STATUS_META[p.status].color
  return (
    <div
      style={{
        position: 'absolute', left, top, width: 176, pointerEvents: 'none',
        background: 'rgba(13,21,36,0.96)', border: '1px solid rgba(148,163,184,0.22)',
        borderRadius: 12, padding: '10px 12px', boxShadow: '0 20px 50px -20px rgba(0,0,0,0.9)', zIndex: 20,
      }}
    >
      <div style={{ fontSize: 11, color: '#cfcfcf', fontWeight: 700, letterSpacing: '.04em' }}>KHASRA {p.parcelNumber}</div>
      <div style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 600, marginTop: 2 }}>{p.ownerName}</div>
      <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>{p.village} · {p.areaHa} ha</div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6 }}>
        <span style={{ width: 8, height: 8, borderRadius: 999, background: color }} />
        <span style={{ fontSize: 10, color: '#94a3b8', textTransform: 'capitalize' }}>{p.status} · risk {p.riskLevel}</span>
      </div>
    </div>
  )
}

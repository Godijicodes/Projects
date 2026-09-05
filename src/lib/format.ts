// Indian numbering + formatting helpers

export function inrCompact(n: number): string {
  // n in rupees → ₹1.2 Cr / ₹45 L / ₹8,500
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(n >= 1e8 ? 0 : 2)} Cr`
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)} L`
  return `₹${Math.round(n).toLocaleString('en-IN')}`
}

export function inrFull(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`
}

export function num(n: number): string {
  return n.toLocaleString('en-IN')
}

export function pct(n: number, digits = 0): string {
  return `${(n * 100).toFixed(digits)}%`
}

export function ha(n: number): string {
  return `${n.toFixed(2)} ha`
}

export const AREA_UNITS = ['hectare', 'acre', 'sqm', 'sqft', 'sqyd', 'bigha'] as const
export type AreaUnit = (typeof AREA_UNITS)[number]

export const UNIT_TO_HA: Record<AreaUnit, number> = {
  hectare: 1,
  acre: 0.404686,
  sqm: 0.0001,
  sqft: 0.0000092903,
  sqyd: 0.0000836127,
  bigha: 0.10117, // Haryana bigha
}

export function toHa(value: number, unit: AreaUnit): number {
  return value * (UNIT_TO_HA[unit] ?? 1)
}

export const AREA_UNIT_LABELS: Record<AreaUnit, string> = {
  hectare: 'Hectare (ha)',
  acre: 'Acre',
  sqm: 'Sq. Meter',
  sqft: 'Sq. Feet',
  sqyd: 'Sq. Yard',
  bigha: 'Bigha (HR)',
}

export function shortDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function relTime(iso: string): string {
  const then = new Date(iso).getTime()
  const now = Date.now()
  const diff = Math.max(0, now - then)
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.floor(hr / 24)
  if (day < 30) return `${day}d ago`
  return shortDate(iso)
}

export function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000)
}

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}

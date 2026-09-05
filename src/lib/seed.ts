import type {
  ActivityItem,
  AuditLog,
  CompensationAward,
  DocumentRecord,
  Hearing,
  LandUse,
  Parcel,
  ParcelStatus,
  Project,
  RiskAssessment,
  RiskFactorScores,
  Stage,
} from './types'
import { overallRisk, riskLevel, topDrivers } from './risk'
import { STAGE_DEFS, stageName } from './stages'

// ── Deterministic PRNG so the demo is stable across reloads ────────────────
function mulberry32(seed: number) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rng = mulberry32(20260904)
const rand = () => rng()
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)]
const between = (a: number, b: number) => a + rand() * (b - a)
const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d

// anchor all timelines to "now"
const NOW = Date.now()
const daysAgo = (d: number) => new Date(NOW - d * 86400000).toISOString()
const daysAhead = (d: number) => new Date(NOW + d * 86400000).toISOString()

// ── Reference pools (Sonipat district, Haryana) ────────────────────────────
export const VILLAGES = [
  'Kundli', 'Rai', 'Bahalgarh', 'Nathupur', 'Jharoth', 'Barwasni',
  'Murthal', 'Rajpur', 'Fazilpur', 'Liwaspur', 'Sersa', 'Khewra',
]
const FIRST = [
  'Gopal', 'Raghav', 'Mahavir', 'Ramesh', 'Om Prakash', 'Dharampal', 'Satpal',
  'Rohtash', 'Balwan', 'Krishan', 'Naresh', 'Randhir', 'Subhash', 'Jaipal',
  'Hoshiar', 'Ved Prakash', 'Sube Singh', 'Anil', 'Prem', 'Karan',
]
const SURNAME = [
  'Singh', 'Malik', 'Dahiya', 'Kadian', 'Antil', 'Rana', 'Chauhan',
  'Nain', 'Panwar', 'Tomar', 'Yadav', 'Prasad',
]
const OFFICERS = [
  'SDM R. Meena', 'Tehsildar S. Kadyan', 'LAO A. Verma',
  'Naib Tehsildar P. Rana', 'Patwari M. Dahiya',
]
const LAND_USES: LandUse[] = [
  'agricultural', 'agricultural', 'agricultural', 'residential',
  'commercial', 'industrial', 'barren',
]
const DOC_LANGS = [
  { lang: 'Hindi', script: 'Devanagari' },
  { lang: 'Hindi', script: 'Devanagari' },
  { lang: 'Urdu', script: 'Nastaʿlīq' },
  { lang: 'Punjabi', script: 'Gurmukhi' },
  { lang: 'English', script: 'Latin' },
]

function fullName() {
  return `${pick(FIRST)} ${pick(SURNAME)}`
}

// ── Geometry: cadastral grid along an NH-44 style corridor ─────────────────
const COLS = 7
const ROWS = 6
const BASE_LNG = 76.988
const BASE_LAT = 28.942
const STEP = 0.0086

export function parcelPolygon(c: number, r: number): { poly: number[][][]; centroid: [number, number] } {
  const x0 = BASE_LNG + c * STEP
  const y0 = BASE_LAT + r * STEP
  const j = () => (rand() - 0.5) * STEP * 0.16 // slight organic jitter
  const gap = STEP * 0.12
  const p0: [number, number] = [x0 + j() + gap, y0 + j() + gap]
  const p1: [number, number] = [x0 + STEP + j() - gap, y0 + j() + gap]
  const p2: [number, number] = [x0 + STEP + j() - gap, y0 + STEP + j() - gap]
  const p3: [number, number] = [x0 + j() + gap, y0 + STEP + j() - gap]
  const cx = (p0[0] + p1[0] + p2[0] + p3[0]) / 4
  const cy = (p0[1] + p1[1] + p2[1] + p3[1]) / 4
  return { poly: [[p0, p1, p2, p3, p0]], centroid: [round(cx, 6), round(cy, 6)] }
}

// ── Projects ───────────────────────────────────────────────────────────────
export const projects: Project[] = [
  {
    id: 'prj-nh44',
    name: 'NH-44 Delhi–Panipat Corridor Expansion',
    shortName: 'NH-44 Corridor',
    sector: 'Highway',
    status: 'active',
    corridor: {
      type: 'LineString',
      coordinates: [
        [76.9905, 28.949],
        [77.012, 28.972],
        [77.031, 28.991],
        [77.047, 29.006],
      ],
    },
    totalParcels: COLS * ROWS,
    totalAreaHa: 0, // filled below
    createdAt: daysAgo(210),
  },
  {
    id: 'prj-wdfc',
    name: 'Western Dedicated Freight Corridor — Rewari Link',
    shortName: 'WDFC Rewari',
    sector: 'Rail',
    status: 'active',
    corridor: { type: 'LineString', coordinates: [[76.62, 28.19], [76.7, 28.28]] },
    totalParcels: 214,
    totalAreaHa: 486.4,
    createdAt: daysAgo(120),
  },
  {
    id: 'prj-imc',
    name: 'Integrated Manufacturing Cluster — Kharkhoda',
    shortName: 'IMC Kharkhoda',
    sector: 'Industrial',
    status: 'active',
    corridor: { type: 'LineString', coordinates: [[76.9, 28.87], [76.93, 28.9]] },
    totalParcels: 168,
    totalAreaHa: 903.1,
    createdAt: daysAgo(95),
  },
]

// ── Parcels + related records ──────────────────────────────────────────────
export const parcels: Parcel[] = []
export const documents: DocumentRecord[] = []
export const stagesByParcel: Record<string, Stage[]> = {}
export const awards: CompensationAward[] = []
export const hearings: Hearing[] = []
export const auditLogs: AuditLog[] = []
export const riskByParcel: Record<string, RiskAssessment> = {}

function statusForStage(stage: number, disputed: boolean): ParcelStatus {
  if (disputed) return 'disputed'
  if (stage <= 2) return 'identified'
  if (stage <= 4) return 'notified'
  if (stage <= 7) return 'surveyed'
  if (stage <= 9) return 'award'
  return 'acquired'
}

export function buildStages(current: number, breached: boolean): Stage[] {
  let cursor = NOW - between(120, 320) * 86400000
  return STAGE_DEFS.map((def) => {
    const owner = pick(OFFICERS)
    if (def.number < current) {
      const started = new Date(cursor).toISOString()
      const took = between(6, (def.slaDays ?? 20) * 1.1) * 86400000
      cursor += took
      const completed = new Date(cursor).toISOString()
      cursor += between(1, 6) * 86400000
      return {
        number: def.number, name: def.name, status: 'completed',
        slaDays: def.slaDays, startedAt: started, completedAt: completed,
        dueAt: def.slaDays ? new Date(new Date(started).getTime() + def.slaDays * 86400000).toISOString() : null,
        owner,
      }
    }
    if (def.number === current) {
      const started = new Date(cursor).toISOString()
      const due = def.slaDays
        ? new Date(new Date(started).getTime() + def.slaDays * 86400000).toISOString()
        : null
      return {
        number: def.number, name: def.name,
        status: breached ? 'breached' : 'in_progress',
        slaDays: def.slaDays, startedAt: started, completedAt: null,
        dueAt: breached && def.slaDays ? daysAgo(between(2, 18)) : due,
        owner,
      }
    }
    return {
      number: def.number, name: def.name, status: 'pending',
      slaDays: def.slaDays, startedAt: null, completedAt: null, dueAt: null, owner,
    }
  })
}

export function buildRiskFactors(stage: number, disputed: boolean): RiskFactorScores {
  const early = stage <= 5 ? 0.2 : 0
  const disp = disputed ? 0.35 : 0
  const clamp = (n: number) => Math.max(0.05, Math.min(0.99, n))
  return {
    ownership: clamp(between(0.1, 0.6) + disp + early * 0.5),
    litigation: clamp(between(0.05, 0.45) + disp * 1.4),
    compensationSla: clamp(between(0.1, 0.7) + (stage >= 8 && stage <= 9 ? 0.25 : 0)),
    completeness: clamp(between(0.1, 0.55) + early),
    documentQuality: clamp(between(0.1, 0.6)),
    areaDiscrepancy: clamp(between(0.05, 0.5) + disp * 0.6),
    encroachment: clamp(between(0.05, 0.4) + (stage >= 10 ? 0.15 : 0)),
  }
}

// Representative multilingual deed extraction (varies per parcel)
function buildDeed(p: Parcel, idx: number): DocumentRecord {
  const { lang, script } = DOC_LANGS[idx % DOC_LANGS.length]
  const deedNo = 4000 + Math.floor(between(100, 999))
  const year = 1990 + Math.floor(between(0, 30))
  const dd = String(Math.floor(between(1, 28))).padStart(2, '0')
  const mm = String(Math.floor(between(1, 12))).padStart(2, '0')
  const conf = between(0.9, 0.99)
  const fields = [
    { key: 'deed_no', label: 'Deed No.', value: `${deedNo}`, confidence: round(between(0.96, 0.99), 2) },
    { key: 'date', label: 'Registration Date', value: `${dd}-${mm}-${year}`, confidence: round(between(0.94, 0.99), 2) },
    { key: 'village', label: 'Village', value: p.village, confidence: round(between(0.95, 0.99), 2) },
    { key: 'area', label: 'Area (ha)', value: `${p.areaHa}`, confidence: round(between(0.93, 0.99), 2) },
    { key: 'boundaries', label: 'Boundaries', value: `N:${p.boundaries.north}`, confidence: round(between(0.88, 0.96), 2) },
    { key: 'vendor', label: 'Vendor', value: p.fatherName, confidence: round(between(0.92, 0.98), 2) },
    { key: 'purchaser', label: 'Purchaser', value: p.ownerName, confidence: round(between(0.92, 0.98), 2) },
    { key: 'registry', label: 'Registry Office', value: `Sub-Registrar, ${p.tehsil}`, confidence: round(between(0.9, 0.97), 2) },
  ]
  const flagged = fields.some((f) => f.confidence < 0.9) || p.status === 'disputed'
  const original =
    lang === 'English'
      ? `Sale Deed No. ${deedNo} executed ${dd}-${mm}-${year} at Village ${p.village}, Tehsil ${p.tehsil}. Vendor Sri ${p.fatherName} transferred Khasra No. ${p.parcelNumber}, area ${p.areaHa} ha to Sri ${p.ownerName}.`
      : `विक्रय पत्र संख्या ${deedNo} दिनांक ${dd}-${mm}-${year} ग्राम ${p.village}, तहसील ${p.tehsil} में निष्पादित। विक्रेता श्री ${p.fatherName} ने खसरा संख्या ${p.parcelNumber}, रकबा ${p.areaHa} हेक्टेयर श्री ${p.ownerName} को हस्तांतरित की।`
  const translated = `Sale Deed No. ${deedNo}, executed ${dd}-${mm}-${year} at Village ${p.village}, Tehsil ${p.tehsil}. Vendor Sri ${p.fatherName} transferred Khasra No. ${p.parcelNumber}, area ${p.areaHa} ha, to purchaser Sri ${p.ownerName}.`
  return {
    id: `doc-${p.id}`,
    parcelId: p.id,
    docType: 'Sale Deed',
    status: flagged ? 'flagged' : p.currentStage >= 3 ? 'verified' : 'extracted',
    language: lang,
    scriptDetected: script,
    ocrConfidence: round(conf, 3),
    originalText: original,
    translatedText: translated,
    fields,
    uploadedBy: pick(OFFICERS),
    createdAt: daysAgo(between(20, 180)),
  }
}

// generate primary project parcels
const prj = projects[0]
let totalArea = 0
let idCounter = 0
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    idCounter++
    const { poly, centroid } = parcelPolygon(c, r)
    const village = pick(VILLAGES)
    const owner = fullName()
    const father = fullName()
    const areaHa = round(between(0.4, 3.2), 2)
    totalArea += areaHa
    const disputed = rand() < 0.14
    const current = Math.max(1, Math.min(12, Math.round(between(1.5, 12))))
    const khasra = `${Math.floor(between(40, 340))}/${Math.floor(between(1, 5))}`

    const parcel: Parcel = {
      id: `p-${String(idCounter).padStart(3, '0')}`,
      projectId: prj.id,
      parcelNumber: khasra,
      ownerName: owner,
      fatherName: father,
      village,
      tehsil: 'Sonipat',
      district: 'Sonipat',
      state: 'Haryana',
      areaHa,
      landUse: pick(LAND_USES),
      status: statusForStage(current, disputed),
      geometry: { type: 'Polygon', coordinates: poly },
      centroid,
      riskScore: 0,
      riskLevel: 'low',
      currentStage: current,
      boundaries: {
        north: rand() < 0.5 ? 'River Channel' : `Khasra ${Math.floor(between(100, 300))}`,
        south: rand() < 0.5 ? 'Main Road (NH-44)' : `Khasra ${Math.floor(between(100, 300))}`,
        east: `Khasra ${Math.floor(between(100, 300))}`,
        west: `Khasra ${Math.floor(between(100, 300))}`,
      },
    }

    // risk
    const breached = disputed ? rand() < 0.6 : rand() < 0.18
    const factors = buildRiskFactors(current, disputed)
    const overall = round(overallRisk(factors), 3)
    const level = riskLevel(overall)
    parcel.riskScore = overall
    parcel.riskLevel = level
    riskByParcel[parcel.id] = {
      parcelId: parcel.id,
      factors,
      overall,
      level,
      drivers: topDrivers(factors),
      assessedAt: daysAgo(between(1, 30)),
    }

    parcels.push(parcel)
    stagesByParcel[parcel.id] = buildStages(current, breached)
    documents.push(buildDeed(parcel, idCounter))

    // some parcels get a second document
    if (rand() < 0.4) {
      const d = buildDeed(parcel, idCounter + 3)
      d.id = `doc2-${parcel.id}`
      d.docType = pick(['Mutation', 'Jamabandi', 'Survey Map'] as const)
      documents.push(d)
    }

    // compensation for parcels at/after valuation
    if (current >= 7) {
      const areaSqm = areaHa * 10000
      const circle = Math.round(between(2200, 6200))
      const mult = round(between(1.8, 2.3), 2)
      const solatium = 1.0
      const calc = Math.round(areaSqm * circle * mult)
      const awarded = Math.round(calc * (1 + solatium) * between(0.98, 1.05))
      const paid = current >= 10 || (current === 9 && rand() < 0.5)
      const initiated = !paid && current >= 9 && rand() < 0.6
      const awardDate = daysAgo(between(20, 120))
      awards.push({
        id: `award-${parcel.id}`,
        parcelId: parcel.id,
        circleRatePerSqm: circle,
        marketMultiplier: mult,
        solatiumPct: solatium,
        calculatedAmount: calc,
        awardedAmount: awarded,
        paymentStatus: paid ? 'completed' : initiated ? 'initiated' : disputed ? 'failed' : 'pending',
        paymentRef: paid ? `DBT/${2026}/${Math.floor(between(10000, 99999))}` : null,
        awardDate,
        slaDueDate: new Date(new Date(awardDate).getTime() + 30 * 86400000).toISOString(),
        paidDate: paid ? daysAgo(between(1, 60)) : null,
      })
    }

    // hearings for parcels around objection/hearing stages or disputed
    if (disputed || (current >= 5 && current <= 8 && rand() < 0.5)) {
      const future = current <= 6 && rand() < 0.6
      hearings.push({
        id: `hear-${parcel.id}`,
        parcelId: parcel.id,
        parcelNumber: parcel.parcelNumber,
        village,
        date: future ? daysAhead(between(1, 25)) : daysAgo(between(2, 60)),
        type: pick(['objection', 'valuation', 'final'] as const),
        outcome: future ? 'scheduled' : disputed ? pick(['adjourned', 'escalated'] as const) : 'resolved',
        attendees: Math.floor(between(2, 9)),
        officer: pick(OFFICERS),
        notes: disputed
          ? 'Landowner contests valuation; boundary overlap with adjacent khasra cited.'
          : 'Objections heard; valuation basis explained and accepted.',
      })
    }

    // audit logs
    if (rand() < 0.4) {
      const t = pick(['satellite', 'field', 'compliance'] as const)
      const sev = disputed ? pick(['high', 'critical'] as const) : pick(['low', 'medium', 'high'] as const)
      auditLogs.push({
        id: `audit-${parcel.id}`,
        parcelId: parcel.id,
        parcelNumber: parcel.parcelNumber,
        type: t,
        finding:
          t === 'satellite'
            ? 'Satellite imagery shows new construction inside notified boundary.'
            : t === 'field'
              ? 'Field survey reports standing crop; possession handover pending.'
              : 'Award declared before objection window fully closed — review needed.',
        severity: sev,
        resolved: rand() < 0.45,
        createdBy: pick(OFFICERS),
        createdAt: daysAgo(between(1, 40)),
      })
    }
  }
}
prj.totalAreaHa = round(totalArea, 1)
projects[0].totalParcels = parcels.length

// ── Derived collections ────────────────────────────────────────────────────
export function docsForParcel(id: string) {
  return documents.filter((d) => d.parcelId === id)
}
export function hearingsForParcel(id: string) {
  return hearings.filter((h) => h.parcelId === id)
}
export function auditForParcel(id: string) {
  return auditLogs.filter((a) => a.parcelId === id)
}
export function awardForParcel(id: string) {
  return awards.find((a) => a.parcelId === id)
}
export function parcelById(id: string) {
  return parcels.find((p) => p.id === id)
}

// ── Activity feed ──────────────────────────────────────────────────────────
export const activity: ActivityItem[] = (() => {
  const items: ActivityItem[] = []
  const sample = [...parcels].sort(() => rand() - 0.5).slice(0, 14)
  sample.forEach((p, i) => {
    const kinds: ActivityItem['kind'][] = ['ocr', 'stage', 'payment', 'audit', 'hearing', 'risk']
    const kind = kinds[i % kinds.length]
    const messages: Record<ActivityItem['kind'], string> = {
      ocr: `Indic OCR extracted deed for ${p.ownerName} (${p.village})`,
      stage: `Advanced to ${stageName(p.currentStage)}`,
      payment: `Compensation disbursed via DBT`,
      audit: `Satellite audit flagged boundary change`,
      hearing: `Public hearing minutes uploaded`,
      risk: `Risk re-scored → ${p.riskLevel.toUpperCase()}`,
    }
    items.push({
      id: `act-${p.id}-${i}`,
      at: daysAgo(between(0.01, 6)),
      actor: pick(OFFICERS),
      action: messages[kind],
      parcelNumber: p.parcelNumber,
      kind,
    })
  })
  return items.sort((a, b) => +new Date(b.at) - +new Date(a.at))
})()

// ── Dashboard stats ────────────────────────────────────────────────────────
export function computeStats() {
  const inProgress = parcels.filter((p) => p.currentStage > 1 && p.currentStage < 12).length
  const acquired = parcels.filter((p) => p.status === 'acquired').length
  const breaches = Object.values(stagesByParcel)
    .flat()
    .filter((s) => s.status === 'breached').length
  const highRisk = parcels.filter((p) => p.riskLevel === 'high' || p.riskLevel === 'critical').length
  const awarded = awards.reduce((s, a) => s + a.awardedAmount, 0)
  const paid = awards.filter((a) => a.paymentStatus === 'completed').reduce((s, a) => s + a.awardedAmount, 0)
  return {
    activeProjects: projects.filter((p) => p.status === 'active').length,
    totalParcels: parcels.length,
    inProgress,
    acquired,
    slaBreaches: breaches,
    highRisk,
    compensationAwarded: awarded,
    compensationPaid: paid,
    avgCycleDays: 168,
    litigationDrop: 0.4,
  }
}

export const stats = computeStats()

// parcels-per-stage histogram
export function stageHistogram() {
  return STAGE_DEFS.map((d) => ({
    stage: d.short,
    number: d.number,
    count: parcels.filter((p) => p.currentStage === d.number).length,
  }))
}

// status distribution
export function statusDistribution() {
  const order: ParcelStatus[] = ['identified', 'notified', 'surveyed', 'award', 'acquired', 'disputed']
  return order.map((s) => ({ status: s, count: parcels.filter((p) => p.status === s).length }))
}

// risk distribution
export function riskDistribution() {
  const levels = ['low', 'medium', 'high', 'critical'] as const
  return levels.map((l) => ({ level: l, count: parcels.filter((p) => p.riskLevel === l).length }))
}

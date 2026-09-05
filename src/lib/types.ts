// ── Domain enums ──────────────────────────────────────────────────────────
export type ParcelStatus =
  | 'identified'
  | 'notified'
  | 'surveyed'
  | 'award'
  | 'acquired'
  | 'disputed'

export type DocumentStatus =
  | 'uploaded'
  | 'processing'
  | 'extracted'
  | 'verified'
  | 'flagged'

export type StageStatus = 'pending' | 'in_progress' | 'completed' | 'breached'

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

export type PaymentStatus = 'pending' | 'initiated' | 'completed' | 'failed'

export type HearingType = 'objection' | 'valuation' | 'final'

export type HearingOutcome = 'scheduled' | 'resolved' | 'adjourned' | 'escalated'

export type AuditType = 'satellite' | 'field' | 'compliance'

export type Severity = 'low' | 'medium' | 'high' | 'critical'

export type LandUse =
  | 'agricultural'
  | 'residential'
  | 'commercial'
  | 'industrial'
  | 'barren'

// ── GeoJSON (minimal) ─────────────────────────────────────────────────────
export interface Polygon {
  type: 'Polygon'
  coordinates: number[][][]
}
export interface LineString {
  type: 'LineString'
  coordinates: number[][]
}

// ── Core entities ─────────────────────────────────────────────────────────
export interface Project {
  id: string
  name: string
  shortName: string
  sector: 'Highway' | 'Rail' | 'Industrial' | 'Power'
  status: 'active' | 'planning' | 'closing'
  corridor: LineString
  totalParcels: number
  totalAreaHa: number
  createdAt: string
}

export interface ExtractedField {
  key: string
  label: string
  value: string
  confidence: number // 0..1
}

export interface DocumentRecord {
  id: string
  parcelId: string
  docType: 'Sale Deed' | 'Mutation' | 'Survey Map' | 'Jamabandi' | 'Khasra'
  status: DocumentStatus
  language: string
  scriptDetected: string
  ocrConfidence: number
  originalText: string
  translatedText: string
  fields: ExtractedField[]
  uploadedBy: string
  createdAt: string
}

export interface Stage {
  number: number
  name: string
  status: StageStatus
  slaDays: number | null
  startedAt: string | null
  completedAt: string | null
  dueAt: string | null
  owner: string
}

export interface Hearing {
  id: string
  parcelId: string
  parcelNumber: string
  village: string
  date: string
  type: HearingType
  outcome: HearingOutcome
  attendees: number
  officer: string
  notes: string
}

export interface CompensationAward {
  id: string
  parcelId: string
  circleRatePerSqm: number
  marketMultiplier: number
  solatiumPct: number
  calculatedAmount: number
  awardedAmount: number
  paymentStatus: PaymentStatus
  paymentRef: string | null
  awardDate: string
  slaDueDate: string
  paidDate: string | null
}

export interface RiskFactorScores {
  ownership: number
  litigation: number
  compensationSla: number
  completeness: number
  documentQuality: number
  areaDiscrepancy: number
  encroachment: number
}

export interface RiskAssessment {
  parcelId: string
  factors: RiskFactorScores
  overall: number
  level: RiskLevel
  drivers: string[]
  assessedAt: string
}

export interface AuditLog {
  id: string
  parcelId: string
  parcelNumber: string
  type: AuditType
  finding: string
  severity: Severity
  resolved: boolean
  createdBy: string
  createdAt: string
}

export interface Parcel {
  id: string
  projectId: string
  parcelNumber: string // Khasra / Survey no
  ownerName: string
  fatherName: string
  village: string
  tehsil: string
  district: string
  state: string
  areaHa: number
  landUse: LandUse
  status: ParcelStatus
  geometry: Polygon
  centroid: [number, number]
  riskScore: number
  riskLevel: RiskLevel
  currentStage: number
  boundaries: { north: string; south: string; east: string; west: string }
}

export interface ActivityItem {
  id: string
  at: string
  actor: string
  action: string
  parcelNumber: string
  kind: 'ocr' | 'stage' | 'payment' | 'audit' | 'hearing' | 'risk'
}

export interface DashboardStats {
  activeProjects: number
  totalParcels: number
  inProgress: number
  acquired: number
  slaBreaches: number
  highRisk: number
  compensationAwarded: number
  compensationPaid: number
  avgCycleDays: number
  litigationDrop: number
}

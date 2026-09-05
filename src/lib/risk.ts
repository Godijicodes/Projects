import type { RiskFactorScores, RiskLevel } from './types'

// 7-factor calibrated delay-prediction model (weights from pitch deck)
export const RISK_WEIGHTS: Record<keyof RiskFactorScores, number> = {
  ownership: 0.25,
  litigation: 0.2,
  compensationSla: 0.15,
  completeness: 0.15,
  documentQuality: 0.1,
  areaDiscrepancy: 0.1,
  encroachment: 0.05,
}

export const RISK_FACTOR_LABELS: Record<keyof RiskFactorScores, string> = {
  ownership: 'Ownership Clarity',
  litigation: 'Litigation Exposure',
  compensationSla: 'Compensation SLA',
  completeness: 'Record Completeness',
  documentQuality: 'Document Quality',
  areaDiscrepancy: 'Area Discrepancy',
  encroachment: 'Encroachment',
}

export function overallRisk(f: RiskFactorScores): number {
  return (Object.keys(RISK_WEIGHTS) as (keyof RiskFactorScores)[]).reduce(
    (sum, k) => sum + f[k] * RISK_WEIGHTS[k],
    0,
  )
}

export function riskLevel(score: number): RiskLevel {
  if (score < 0.3) return 'low'
  if (score < 0.6) return 'medium'
  if (score < 0.8) return 'high'
  return 'critical'
}

export const RISK_COLORS: Record<RiskLevel, string> = {
  low: '#ffffff',
  medium: '#c9c9c9',
  high: '#b0b0b0',
  critical: '#ffffff',
}

export function topDrivers(f: RiskFactorScores, n = 3): string[] {
  return (Object.keys(f) as (keyof RiskFactorScores)[])
    .map((k) => ({ k, contrib: f[k] * RISK_WEIGHTS[k] }))
    .sort((a, b) => b.contrib - a.contrib)
    .slice(0, n)
    .map((x) => RISK_FACTOR_LABELS[x.k])
}

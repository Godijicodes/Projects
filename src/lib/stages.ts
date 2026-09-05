export interface StageDef {
  number: number
  name: string
  short: string
  slaDays: number | null
  description: string
}

// Standardized 12-stage acquisition lifecycle (RFCTLARR-aligned demo model)
export const STAGE_DEFS: StageDef[] = [
  { number: 1, name: 'Corridor Alignment', short: 'Corridor', slaDays: null, description: 'Match project alignment against cadastral plots.' },
  { number: 2, name: 'Preliminary Survey', short: 'Survey', slaDays: 15, description: 'Ground-truth boundaries and demarcation.' },
  { number: 3, name: 'Social Impact Assessment', short: 'SIA', slaDays: 30, description: 'Assess displacement and livelihood impact.' },
  { number: 4, name: 'Notification U/S 19', short: 'Notify', slaDays: 30, description: 'Publish statutory acquisition notification.' },
  { number: 5, name: 'Objection Handling', short: 'Objections', slaDays: 30, description: 'Register and adjudicate landowner objections.' },
  { number: 6, name: 'Public Hearing', short: 'Hearing', slaDays: 15, description: 'Conduct statutory public hearing.' },
  { number: 7, name: 'Valuation Report', short: 'Valuation', slaDays: 30, description: 'Circle-rate + market valuation of parcel.' },
  { number: 8, name: 'Award Declaration', short: 'Award', slaDays: 30, description: 'Declare compensation award U/S 23.' },
  { number: 9, name: 'Compensation Deposit', short: 'Compensate', slaDays: 30, description: 'Direct settlement within 30-day SLA.' },
  { number: 10, name: 'Possession Handover', short: 'Possession', slaDays: 15, description: 'Physical possession logged and handed over.' },
  { number: 11, name: 'Title Transfer', short: 'Title', slaDays: 30, description: 'Mutation and title transfer to acquiring body.' },
  { number: 12, name: 'Satellite Monitoring', short: 'Monitor', slaDays: null, description: 'Continuous satellite audit for encroachment.' },
]

export const stageName = (n: number) => STAGE_DEFS[n - 1]?.name ?? `Stage ${n}`
export const stageShort = (n: number) => STAGE_DEFS[n - 1]?.short ?? `S${n}`

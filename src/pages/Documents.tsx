import { useMemo, useState } from 'react'
import {
  Search, ScanText, Languages, FileText, Check, TriangleAlert, Sparkles,
  ArrowRight, CircleCheck, Flag, FileScan, Stamp,
} from 'lucide-react'
import { Card, Pill, EmptyState } from '@/components/ui'
import { documents, parcelById } from '@/lib/seed'
import { cx, shortDate } from '@/lib/format'
import type { DocumentStatus } from '@/lib/types'

const STATUS_F: (DocumentStatus | 'all')[] = ['all', 'verified', 'extracted', 'flagged', 'processing']

function confColor(c: number) {
  return c >= 0.8 ? '#34d399' : c >= 0.5 ? '#fbbf24' : '#f43f5e'
}

function PipelineStep({ n, label, tool, done }: { n: number; label: string; tool: string; done?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className={cx('grid h-7 w-7 place-items-center rounded-lg border text-[11px] font-bold', done ? 'border-white/40 bg-white/10 text-white' : 'border-white/10 bg-white/[0.03] text-mist')}>
        {done ? <Check className="h-3.5 w-3.5" /> : n}
      </div>
      <div className="leading-tight">
        <div className="text-[11px] font-semibold text-neutral-200">{label}</div>
        <div className="text-[10px] text-mist">{tool}</div>
      </div>
    </div>
  )
}

export default function Documents() {
  const [query, setQuery] = useState('')
  const [statusF, setStatusF] = useState<DocumentStatus | 'all'>('all')
  const [selectedId, setSelectedId] = useState<string>(documents[0]?.id ?? '')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return documents.filter((d) => {
      if (statusF !== 'all' && d.status !== statusF) return false
      const p = parcelById(d.parcelId)
      if (q && !`${d.docType} ${d.language} ${p?.ownerName ?? ''} ${p?.village ?? ''}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [query, statusF])

  const doc = documents.find((d) => d.id === selectedId) ?? filtered[0] ?? null
  const parcel = doc ? parcelById(doc.parcelId) : null

  const langCount = new Set(documents.map((d) => d.language)).size
  const verified = documents.filter((d) => d.status === 'verified').length
  const flagged = documents.filter((d) => d.status === 'flagged').length

  return (
    <div className="space-y-5">
      {/* stat strip */}
      <div className="grid gap-4 sm:grid-cols-4">
        <StatChip icon={<ScanText className="h-4 w-4" />} value={String(documents.length)} label="Documents processed" color="#38bdf8" />
        <StatChip icon={<Languages className="h-4 w-4" />} value={String(langCount)} label="Languages detected" color="#a78bfa" />
        <StatChip icon={<CircleCheck className="h-4 w-4" />} value={String(verified)} label="Verified" color="#34d399" />
        <StatChip icon={<Flag className="h-4 w-4" />} value={String(flagged)} label="Flagged for review" color="#fb923c" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
        {/* List */}
        <Card className="flex max-h-[640px] flex-col overflow-hidden p-0">
          <div className="space-y-3 border-b border-white/8 p-3">
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
              <Search className="h-4 w-4 text-mist" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search deeds…" className="w-full bg-transparent text-sm text-neutral-200 placeholder:text-mist/70 focus:outline-none" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_F.map((s) => (
                <button key={s} onClick={() => setStatusF(s)} className={cx('rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors', statusF === s ? 'bg-brand/15 text-brand' : 'bg-white/[0.03] text-mist hover:text-neutral-200')}>{s}</button>
              ))}
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {filtered.map((d) => {
              const p = parcelById(d.parcelId)
              return (
                <button key={d.id} onClick={() => setSelectedId(d.id)} className={cx('flex w-full items-center gap-3 border-b border-white/5 px-4 py-3 text-left transition-colors', doc?.id === d.id ? 'bg-brand/[0.07]' : 'hover:bg-white/[0.03]')}>
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/8 bg-white/[0.03] text-brand"><FileText className="h-4 w-4" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-neutral-100">{d.docType}</div>
                    <div className="truncate text-[11px] text-mist">{p?.ownerName} · {d.language}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {d.status === 'flagged' ? <TriangleAlert className="h-4 w-4 text-neutral-300" /> : d.status === 'verified' ? <CircleCheck className="h-4 w-4 text-white" /> : <ScanText className="h-4 w-4 text-white" />}
                    <span className="text-[9px] font-semibold tabnum" style={{ color: confColor(d.ocrConfidence) }}>{Math.round(d.ocrConfidence * 100)}%</span>
                  </div>
                </button>
              )
            })}
            {filtered.length === 0 && <EmptyState icon={<Search className="h-5 w-5" />} title="No documents" />}
          </div>
        </Card>

        {/* Viewer */}
        {doc && parcel ? (
          <div className="space-y-5">
            {/* pipeline */}
            <Card className="p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand/80"><Sparkles className="h-3.5 w-3.5" />AI Extraction Pipeline</span>
                <div className="ml-auto flex flex-wrap items-center gap-3">
                  <PipelineStep n={1} label="OCR" tool="Tesseract" done />
                  <ArrowRight className="h-3.5 w-3.5 text-mist" />
                  <PipelineStep n={2} label="Translate" tool="IndicTrans · Bhashini" done />
                  <ArrowRight className="h-3.5 w-3.5 text-mist" />
                  <PipelineStep n={3} label="Reconcile" tool="Gemini" done />
                </div>
              </div>
            </Card>

            <div className="grid gap-5 lg:grid-cols-2">
              {/* Original scanned */}
              <Card className="overflow-hidden p-0">
                <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
                  <span className="flex items-center gap-2 text-[13px] font-semibold text-neutral-100"><FileScan className="h-4 w-4 text-brand" />Original (scanned)</span>
                  <Pill><Languages className="h-3 w-3" />{doc.language} · {doc.scriptDetected}</Pill>
                </div>
                <div className="p-4">
                  <div className="relative rounded-lg border border-white/20 bg-neutral-200 p-5 text-neutral-900 shadow-inner" style={{ fontFamily: 'Georgia, serif' }}>
                    <div className="absolute right-3 top-3 flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-neutral-500"><Stamp className="h-3 w-3" />Sub-Registrar</div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-600">Deed of Sale · विक्रय पत्र</div>
                    <div className="mt-3 text-[13px] leading-relaxed">{doc.originalText}</div>
                    <div className="mt-4 flex items-center justify-between border-t border-black/15 pt-3 text-[10px] text-neutral-600">
                      <span>Khasra {parcel.parcelNumber}</span>
                      <span>Village {parcel.village}</span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2">
                    <Languages className="h-4 w-4 text-white" />
                    <div className="text-[12px] text-neutral-300"><span className="font-semibold text-white">IndicTrans → EN:</span> {doc.translatedText}</div>
                  </div>
                </div>
              </Card>

              {/* Extracted */}
              <Card className="overflow-hidden p-0">
                <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
                  <span className="flex items-center gap-2 text-[13px] font-semibold text-neutral-100"><ScanText className="h-4 w-4 text-brand" />Extracted Fields</span>
                  <span className="text-[11px] tabnum text-mist">OCR {Math.round(doc.ocrConfidence * 100)}%</span>
                </div>
                <div className="space-y-2 p-4">
                  {doc.fields.map((f) => (
                    <div key={f.key} className="rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-mist">{f.label}</span>
                        <span className="flex items-center gap-1.5 text-[10px] font-semibold tabnum" style={{ color: confColor(f.confidence) }}>
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: confColor(f.confidence) }} />
                          {Math.round(f.confidence * 100)}%
                        </span>
                      </div>
                      <div className="mt-0.5 text-[13px] font-medium text-neutral-100">{f.value}</div>
                    </div>
                  ))}
                  <div className="flex items-center gap-2 pt-2">
                    <button className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-[12px] font-semibold text-white hover:bg-white/25"><Check className="h-3.5 w-3.5" />Verify</button>
                    <button className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/12 px-3 py-2 text-[12px] font-semibold text-neutral-300 hover:bg-white/20"><Flag className="h-3.5 w-3.5" />Flag for review</button>
                  </div>
                </div>
              </Card>
            </div>

            <div className="text-[11px] text-mist">Document linked to Khasra {parcel.parcelNumber} · {parcel.ownerName} · uploaded by {doc.uploadedBy} · {shortDate(doc.createdAt)}</div>
          </div>
        ) : (
          <Card className="p-5"><EmptyState icon={<ScanText className="h-5 w-5" />} title="Select a document" /></Card>
        )}
      </div>
    </div>
  )
}

function StatChip({ icon, value, label, color }: { icon: React.ReactNode; value: string; label: string; color: string }) {
  return (
    <Card className="flex items-center gap-3 p-4">
      <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10" style={{ color, background: `${color}18` }}>{icon}</div>
      <div>
        <div className="font-display text-xl font-extrabold tabnum text-neutral-50">{value}</div>
        <div className="text-[11px] text-mist">{label}</div>
      </div>
    </Card>
  )
}

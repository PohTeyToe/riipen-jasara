// Date formatting helpers for the demo.
//
// `formatAuditTimestamp` produces a UTC ISO-like wire format
// (`2026-05-08T19:39:14Z`) so the audit row reads in the same shape as
// the right card's `serverTime` meta value. Picking ISO/UTC keeps the
// row temporally coherent across viewer time zones — Phase 7 QA flagged
// the locale-formatted variant as the single most visible coherence
// break in the demo.

export function formatAuditTimestamp(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  // Strip trailing milliseconds so the output matches `serverTime` shape.
  return d.toISOString().replace(/\.\d{3}Z$/, 'Z')
}

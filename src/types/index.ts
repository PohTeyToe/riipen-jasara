// Reconcile Theater — domain types.
// Phase 3: canonical type vocabulary for the demo.
//
// Boundary discipline:
//   - TypeScript names are camelCase. Snake_case appears only where the
//     Amazon SP-API wire format demands it (rendered JSON keys in the
//     payload card body). Conversion happens at the render boundary, not
//     in shared types.
//   - Branded strings encode the shape of identifiers without burdening
//     the runtime: a `ManifestBoxId` is structurally a string but cannot
//     be passed where a `FNSKU` is expected.

// -- Branded scalars -------------------------------------------------------

declare const __manifestBoxIdBrand: unique symbol
declare const __fnskuBrand: unique symbol

/**
 * Our prep center's manifest box identifier.
 * Shape: `MFC-NNNNN-X` (e.g. `MFC-44021-A`). The `MFC` prefix marks the
 * record as ours; Amazon's `externalContainerIdentifier` uses `PB-` to
 * mirror the shape from a different namespace.
 */
export type ManifestBoxId = string & { readonly [__manifestBoxIdBrand]: void }

/**
 * Amazon's per-item Fulfillment Network SKU. Shape: `X` + 9 alphanumeric.
 */
export type FNSKU = string & { readonly [__fnskuBrand]: void }

// -- Manifest + record ----------------------------------------------------

/**
 * One physical box in our prep record. Mirrors how PrepBusiness represents
 * a packed manifest box internally — quantity is the unit count, weight is
 * a typed value+unit pair (we standardize on KG; SP-API can return LB).
 */
export interface ManifestBox {
  boxId: ManifestBoxId
  externalContainerIdentifier: string | null
  quantity: number
  boxWeight: { value: number; unit: 'KG' | 'LB' }
  fnskus: FNSKU[]
}

/**
 * Our prep center's record for a shipment. Authoritative on our side until
 * an Amazon payload arrives and one or more fields diverge.
 */
export interface ShipmentRecord {
  id: string
  merchantId: string
  channel: 'AMAZON_NA' | 'AMAZON_EU' | 'AMAZON_UK' | 'AMAZON_JP'
  fbaPlanId: string
  manifest: ManifestBox[]
  audit: AuditEntry[]
}

// -- Amazon SP-API shapes -------------------------------------------------

/**
 * Single box in Amazon's `listInboundPlanBoxes` response. Mirrors the
 * SP-API wire shape post-camelCase conversion. `boxId` is nullable per
 * v0.11.3 of `php-amzn-selling-partner-api` (PR #100, 2026-03-24): when
 * Amazon omits it, the box is identified by `externalContainerIdentifier`
 * instead.
 */
export interface AmazonInboundPlanBox {
  boxId: string | null
  externalContainerIdentifier: string | null
  quantity: number
  weight: { value: number; unit: 'KG' | 'LB' }
  items: { fnsku: FNSKU; quantity: number }[]
}

/**
 * Wrapper response for `GET /inbound/v0/plans/{planId}/boxes`.
 *
 * Only what the SP-API actually puts in the response body. `requestId` and
 * `serverTime` are HTTP response headers (`x-amzn-RequestId`, `Date`), not
 * body fields — see `AmazonInboundPlanMetadata`.
 */
export interface AmazonInboundPlanResponse {
  boxes: AmazonInboundPlanBox[]
  pagination: { nextToken: string | null }
}

/**
 * SP-API response metadata sourced from HTTP headers, not the body. The
 * meta-strip above the JSON renders these; the JSON body never does.
 *   - `requestId` from `x-amzn-RequestId`
 *   - `serverTime` from the response `Date` header
 */
export interface AmazonInboundPlanMetadata {
  requestId: string
  serverTime: string
}

// -- Divergence model -----------------------------------------------------

/**
 * Discriminated union by field name. Each variant carries the per-field
 * value types — `box_id` is string|null on either side, `quantity` is a
 * number on either side, `box_weight` is the typed weight pair.
 *
 * Phase 4 narrows on `kind` to render the right comparison view.
 */
export type DivergenceField =
  | { kind: 'box_id'; ours: string | null; theirs: string | null }
  | { kind: 'quantity'; ours: number; theirs: number }
  | {
      kind: 'box_weight'
      ours: { value: number; unit: 'KG' | 'LB' }
      theirs: { value: number; unit: 'KG' | 'LB' }
    }

/**
 * One row in the center divergence column. Carries the field, both values,
 * a severity tier, and the recommended resolution rule (Phase 4 will let
 * the operator override).
 */
export interface DivergenceRow {
  field: DivergenceField['kind']
  oursValue: string
  theirsValue: string
  severity: 'block' | 'amber' | 'info'
  recommendedResolution: 'trust_ours' | 'trust_theirs' | 'compound_key'
  note?: string
}

// -- Audit row ------------------------------------------------------------

/**
 * One mono audit row entry. Renders as a single line at the bottom of the
 * screen; multiple entries form a thin journal. Phase 4 appends an entry
 * when the operator commits a resolution.
 */
export interface AuditEntry {
  timestamp: string
  actor: string
  action: string
  subject: string
  note?: string
  eventId: string
}

// -- Composite exhibit ----------------------------------------------------

/**
 * A complete preset for the demo: our record + Amazon's response (body)
 * + the response metadata (headers) + the three divergence rows that
 * should appear in the center column. Phase 6 cycles through `exhibits[]`.
 *
 * `theirs` is body-only. `theirsMeta` carries the headers (requestId,
 * serverTime) that the meta-strip above the JSON renders.
 */
export interface Exhibit {
  id: string
  label: string
  description: string
  ours: ShipmentRecord
  theirs: AmazonInboundPlanResponse
  theirsMeta: AmazonInboundPlanMetadata
  divergences: DivergenceRow[]
}

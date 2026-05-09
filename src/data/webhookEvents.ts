// webhookEvents.ts — real-shape PrepBusiness webhook event fixtures.
//
// Three events fire in sequence after the operator finishes resolving an
// exception, in this order:
//   1. shipment.exception.opened      — fired when divergences first detect
//   2. shipment.exception.reconciled  — fired when all resolutions commit
//   3. shipment.adjustment.created    — fired when the compound-key match
//                                       materializes a backend adjustment
//
// REAL-SHAPE CONSTRAINTS (read this before tweaking):
//
//   - Every value here is STRUCTURAL, not derived from any internal source.
//     Header names, payload keys, ULIDs, UUIDs, signatures, idempotency keys
//     are shaped to match what a real Stripe-style webhook would carry. None
//     of them are computed from real cryptography. Signatures are 64-char
//     hex strings shaped like SHA-256 output, not actual SHA-256 of the
//     payload.
//   - ULIDs follow Crockford base32 (26 chars, leading "01HX" timestamp
//     prefix). They are deterministic per exhibit so reloads produce stable
//     screenshots.
//   - UUIDs are deterministic v4-shaped 32-hex-with-dashes strings.
//   - merchant_id values are mock; no real PrepBusiness customer is named.
//   - The about-this-demo modal + footer disclaimer cover the "concept-level
//     mock" framing; this file deliberately reads honest-in-shape so
//     operators familiar with webhook delivery infra recognise the surface.
//
// The events are keyed by exhibit id so the Phase 6 cycler can swap them
// in unison with the divergence rows.

import type { Exhibit } from '@/types'

/** One header line in a webhook delivery. */
export interface WebhookHeader {
  name: string
  value: string
}

/** A prior delivery attempt that failed; the current attempt is the success. */
export interface PriorAttempt {
  attemptNumber: number
  status: number
  statusText: string
  latencyMs: number
  ackTimestamp: string
}

/** Footer state for the right-pane delivery strip. */
export interface WebhookDelivery {
  retryCount: number
  retryMax: number
  status: number
  statusText: string
  latencyMs: number
  ackTimestamp: string
  /** Optional list of prior failed attempts (for retry-sequence demos). */
  priorAttempts?: PriorAttempt[]
}

/** One webhook event fixture. */
export interface WebhookEvent {
  /** PrepBusiness event name (matches `X-PrepBusiness-Event` header). */
  name: string
  /** Mono-friendly short label for the left-rail row. */
  shortName: string
  /** ULID-shape id. */
  id: string
  /** ISO8601 (matches `created_at` in the body). */
  createdAt: string
  /** Delivery UUID v4 shape. */
  deliveryId: string
  /** Idempotency key (ULID shape). */
  idempotencyKey: string
  /** Signature value: `t=<unix-ts>,v1=<hex64>`. Mock hex; not real SHA-256. */
  signature: string
  /** All six header lines, in display order. */
  headers: WebhookHeader[]
  /** Body that signs and serializes; shape only. */
  body: Record<string, unknown>
  /** Footer delivery state. */
  delivery: WebhookDelivery
}

// -- Helpers ---------------------------------------------------------------

/**
 * Build the standard 6-header set for a webhook event. The header VALUES
 * vary per event; the header NAMES are stable across all three events in
 * a delivery. Order is deliberate: Content-Type and User-Agent first
 * (transport), then identity / signature triple, finally the delivery id.
 */
function makeHeaders(
  eventName: string,
  idempotencyKey: string,
  signature: string,
  deliveryId: string
): WebhookHeader[] {
  return [
    { name: 'Content-Type', value: 'application/json' },
    { name: 'User-Agent', value: 'PrepBusiness/1.0 (+https://prepbusiness.com/docs/webhooks)' },
    { name: 'X-Idempotency-Key', value: idempotencyKey },
    { name: 'X-PrepBusiness-Signature', value: signature },
    { name: 'X-PrepBusiness-Event', value: eventName },
    { name: 'X-PrepBusiness-Delivery', value: deliveryId },
  ]
}

// -- Exhibit 1: box_id_null -----------------------------------------------
//
// SHP-44021. The PR #100 case. Three full divergences resolve into a
// reconciled state and a compound-key adjustment materializes.
const boxIdNullEvents: WebhookEvent[] = [
  {
    name: 'shipment.exception.opened',
    shortName: 'exception.opened',
    id: 'evt_01HXGM4K7P0Z3J9R8X2A1QB6TZ',
    createdAt: '2026-05-08T19:41:21Z',
    deliveryId: 'd2f4a168-9b7e-4c5d-a1f3-7e8b2c4f9a06',
    idempotencyKey: '01HXGM4K7P0Z3J9R8X2A1QB6TZ',
    signature: 't=1778269281,v1=8a4e1c9d0f37b62a5e8d4c1b9f6a3d7e2c5b8f1a4d9e6c3b0a7f2d5e8c1b4a9f',
    headers: [],
    body: {
      id: 'evt_01HXGM4K7P0Z3J9R8X2A1QB6TZ',
      event: 'shipment.exception.opened',
      created_at: '2026-05-08T19:41:21Z',
      data: {
        shipment_id: 'SHP-44021',
        merchant_id: 'A2WK1ZJ8L0XQ4P',
        fba_plan_id: 'FBA17XY8M2Q',
        exception_count: 3,
        divergent_fields: ['box_id', 'quantity', 'box_weight'],
        detected_by: 'sp_api_inbound_reconciler',
        sp_api_request_id: 'a8f2d1c4-7b3e-4f15-9c8d-2e1a4b6c7f93',
      },
    },
    delivery: {
      retryCount: 0,
      retryMax: 8,
      status: 200,
      statusText: 'OK',
      latencyMs: 142,
      ackTimestamp: '2026-05-08T19:41:21Z',
    },
  },
  {
    name: 'shipment.exception.reconciled',
    shortName: 'exception.reconciled',
    id: 'evt_01HXGM4K7P6X8K3M9R7P4Y2BVK',
    createdAt: '2026-05-08T19:41:22Z',
    deliveryId: 'e7a9c283-1b6f-4d8e-9c2a-5f7b8e1d3c40',
    idempotencyKey: '01HXGM4K7P6X8K3M9R7P4Y2BVK',
    signature: 't=1778269282,v1=3b7c2f9e1d6a4b5c8e0f7d2a9c6b3e1f8d4a7c2e5b9f1d6a3c8e4f7b2d5a9c1e',
    headers: [],
    body: {
      id: 'evt_01HXGM4K7P6X8K3M9R7P4Y2BVK',
      event: 'shipment.exception.reconciled',
      created_at: '2026-05-08T19:41:22Z',
      data: {
        shipment_id: 'SHP-44021',
        merchant_id: 'A2WK1ZJ8L0XQ4P',
        reconciler: 'abdallah',
        opened_event_id: 'evt_01HXGM4K7P0Z3J9R8X2A1QB6TZ',
        resolutions: [
          {
            field: 'box_id',
            resolution: 'compound_key',
            rule: '(externalContainerIdentifier, fbaInboundPlanId)',
            ours: 'MFC-44021-A',
            theirs: null,
          },
          {
            field: 'quantity',
            resolution: 'trust_ours',
            delta: 2,
            ours: 18,
            theirs: 20,
          },
          {
            field: 'box_weight',
            resolution: 'trust_theirs',
            delta_kg: 0.4,
            ours: 12.6,
            theirs: 13.0,
          },
        ],
      },
    },
    delivery: {
      retryCount: 0,
      retryMax: 8,
      status: 200,
      statusText: 'OK',
      latencyMs: 89,
      ackTimestamp: '2026-05-08T19:41:22Z',
    },
  },
  {
    name: 'shipment.adjustment.created',
    shortName: 'adjustment.created',
    id: 'evt_01HXGM4K7PF4D7G2K8R1N5T0XW',
    createdAt: '2026-05-08T19:41:23Z',
    deliveryId: 'f3b8d472-5a2c-4e9f-b1d6-8c4e7a2f9d15',
    idempotencyKey: '01HXGM4K7PF4D7G2K8R1N5T0XW',
    signature: 't=1778269283,v1=5d9b2e7f1c4a6d8b3e0f5c2a9d6b4e1f7c2a8d5b0e3f9c6a1d4b7e2f5c8a0d3b',
    headers: [],
    body: {
      id: 'evt_01HXGM4K7PF4D7G2K8R1N5T0XW',
      event: 'shipment.adjustment.created',
      created_at: '2026-05-08T19:41:23Z',
      data: {
        shipment_id: 'SHP-44021',
        merchant_id: 'A2WK1ZJ8L0XQ4P',
        adjustment_id: 'adj_01HXGM4K7PF4D7G2K8R1N5T0XW',
        adjustment_type: 'inbound_reconciliation',
        billable_service: 'box_reconciliation',
        amount_cents: 350,
        currency: 'USD',
        triggered_by: 'evt_01HXGM4K7P6X8K3M9R7P4Y2BVK',
        notes: 'box_reconciliation billable; compound-key match on (externalContainerIdentifier, fbaInboundPlanId)',
      },
    },
    delivery: {
      retryCount: 0,
      retryMax: 8,
      status: 200,
      statusText: 'OK',
      latencyMs: 211,
      ackTimestamp: '2026-05-08T19:41:23Z',
    },
  },
]

// -- Exhibit 2: short_pick -------------------------------------------------
//
// SHP-44022. One quantity divergence. The reconciled event carries a single
// resolution; the adjustment is a recount-claim signal rather than a
// compound-key match.
const shortPickEvents: WebhookEvent[] = [
  {
    name: 'shipment.exception.opened',
    shortName: 'exception.opened',
    id: 'evt_01HXGJ8M3R5Y4K2N7Z9P0WB1VT',
    createdAt: '2026-05-08T18:14:03Z',
    deliveryId: 'a4c2e591-8b7d-4f6e-9c3a-1b5e7d2f8c40',
    idempotencyKey: '01HXGJ8M3R5Y4K2N7Z9P0WB1VT',
    signature: 't=1778264043,v1=1f3a8b7c2e9d5f4a6c8b0d3e7f2a9c5b1e6d8f4a0c3b7e9d2f5a8c1b4e6d0f3a',
    headers: [],
    body: {
      id: 'evt_01HXGJ8M3R5Y4K2N7Z9P0WB1VT',
      event: 'shipment.exception.opened',
      created_at: '2026-05-08T18:14:03Z',
      data: {
        shipment_id: 'SHP-44022',
        merchant_id: 'A2WK1ZJ8L0XQ4P',
        fba_plan_id: 'FBA17XY8M2Q',
        exception_count: 1,
        divergent_fields: ['quantity'],
        detected_by: 'sp_api_inbound_reconciler',
        sp_api_request_id: 'b9e1d2c3-4f5a-4b8c-9d6e-2f7a1c4b8d56',
      },
    },
    delivery: {
      retryCount: 0,
      retryMax: 8,
      status: 200,
      statusText: 'OK',
      latencyMs: 118,
      ackTimestamp: '2026-05-08T18:14:03Z',
    },
  },
  {
    name: 'shipment.exception.reconciled',
    shortName: 'exception.reconciled',
    id: 'evt_01HXGJ8M3R7B2X1M4K8R3T5V6C',
    createdAt: '2026-05-08T18:14:04Z',
    deliveryId: 'b5d3f602-9c8e-4a7d-b2e4-6f8c9b3e1d52',
    idempotencyKey: '01HXGJ8M3R7B2X1M4K8R3T5V6C',
    signature: 't=1778264044,v1=4c7e2b9d1f5a8c3b6e0d4f7a2c9b5e1f8d3a6c0e4b7f2d9a5c8b1e3f6d0a4c7b',
    headers: [],
    body: {
      id: 'evt_01HXGJ8M3R7B2X1M4K8R3T5V6C',
      event: 'shipment.exception.reconciled',
      created_at: '2026-05-08T18:14:04Z',
      data: {
        shipment_id: 'SHP-44022',
        merchant_id: 'A2WK1ZJ8L0XQ4P',
        reconciler: 'abdallah',
        opened_event_id: 'evt_01HXGJ8M3R5Y4K2N7Z9P0WB1VT',
        resolutions: [
          {
            field: 'quantity',
            resolution: 'trust_ours',
            delta: -2,
            ours: 24,
            theirs: 22,
          },
        ],
      },
    },
    delivery: {
      retryCount: 0,
      retryMax: 8,
      status: 200,
      statusText: 'OK',
      latencyMs: 96,
      ackTimestamp: '2026-05-08T18:14:04Z',
    },
  },
  {
    name: 'shipment.adjustment.created',
    shortName: 'adjustment.created',
    id: 'evt_01HXGJ8M3R4D8H1M5N9R3T7V2Z',
    createdAt: '2026-05-08T18:14:05Z',
    deliveryId: 'c6e4a713-2d9f-4b8a-c3f5-7d9a0c4e2b63',
    idempotencyKey: '01HXGJ8M3R4D8H1M5N9R3T7V2Z',
    signature: 't=1778264045,v1=7b1c4e8f2a5d9b6c0e3f7a1d4b8c2e6f0a3c7d9b1e4f8a2c6d0b3e7f1a4c8d2b',
    headers: [],
    body: {
      id: 'evt_01HXGJ8M3R4D8H1M5N9R3T7V2Z',
      event: 'shipment.adjustment.created',
      created_at: '2026-05-08T18:14:05Z',
      data: {
        shipment_id: 'SHP-44022',
        merchant_id: 'A2WK1ZJ8L0XQ4P',
        adjustment_id: 'adj_01HXGJ8M3R4D8H1M5N9R3T7V2Z',
        adjustment_type: 'recount_claim',
        billable_service: 'inbound_recount',
        amount_cents: 0,
        currency: 'USD',
        triggered_by: 'evt_01HXGJ8M3R7B2X1M4K8R3T5V6C',
        notes: 'manifest signed at 24; amazon under-scanned by 2',
      },
    },
    delivery: {
      retryCount: 0,
      retryMax: 8,
      status: 200,
      statusText: 'OK',
      latencyMs: 174,
      ackTimestamp: '2026-05-08T18:14:05Z',
    },
  },
]

// -- Exhibit 3: carrier_weight_rejected ------------------------------------
//
// SHP-44023. Hard-block divergence (rose tier). FedEx refused the box.
// The adjustment is a re-pack signal.
const carrierWeightEvents: WebhookEvent[] = [
  {
    name: 'shipment.exception.opened',
    shortName: 'exception.opened',
    id: 'evt_01HXGH7N4Q6X3M1N8Y2K9V0BCM',
    createdAt: '2026-05-08T16:49:52Z',
    deliveryId: 'd7e5b824-3f0a-4c9b-d4f6-8e0b1c5f3a74',
    idempotencyKey: '01HXGH7N4Q6X3M1N8Y2K9V0BCM',
    signature: 't=1778258992,v1=2a5b8d1e4c7f0a3b6d9c2e5f8a1d4b7c0e3f6a9d2c5b8e1f4a7d0c3b6e9f2a5d',
    headers: [],
    body: {
      id: 'evt_01HXGH7N4Q6X3M1N8Y2K9V0BCM',
      event: 'shipment.exception.opened',
      created_at: '2026-05-08T16:49:52Z',
      data: {
        shipment_id: 'SHP-44023',
        merchant_id: 'A2WK1ZJ8L0XQ4P',
        fba_plan_id: 'FBA17XY8M2Q',
        exception_count: 1,
        divergent_fields: ['box_weight'],
        detected_by: 'carrier_intake_validator',
        carrier: 'FEDEX',
        sp_api_request_id: 'c0d2e3f4-5a6b-4c7d-8e9f-1a2b3c4d5e67',
      },
    },
    delivery: {
      retryCount: 1,
      retryMax: 8,
      status: 200,
      statusText: 'OK',
      latencyMs: 89,
      ackTimestamp: '2026-05-08T16:49:52Z',
      priorAttempts: [
        {
          attemptNumber: 1,
          status: 503,
          statusText: 'Service Unavailable',
          latencyMs: 31,
          ackTimestamp: '2026-05-08T16:49:51Z',
        },
      ],
    },
  },
  {
    name: 'shipment.exception.reconciled',
    shortName: 'exception.reconciled',
    id: 'evt_01HXGH7N4Q5T7Y4N2P9Z3K1M0D',
    createdAt: '2026-05-08T16:49:53Z',
    deliveryId: 'e8f6c935-4a1b-4d0c-e5a7-9f1c2d6b4e85',
    idempotencyKey: '01HXGH7N4Q5T7Y4N2P9Z3K1M0D',
    signature: 't=1778258993,v1=6e9d2a5c8b1f4d7a0c3e6b9d2f5a8c1e4b7d0a3c6e9b2d5f8a1c4e7b0d3a6f9c',
    headers: [],
    body: {
      id: 'evt_01HXGH7N4Q5T7Y4N2P9Z3K1M0D',
      event: 'shipment.exception.reconciled',
      created_at: '2026-05-08T16:49:53Z',
      data: {
        shipment_id: 'SHP-44023',
        merchant_id: 'A2WK1ZJ8L0XQ4P',
        reconciler: 'abdallah',
        opened_event_id: 'evt_01HXGH7N4Q6X3M1N8Y2K9V0BCM',
        resolutions: [
          {
            field: 'box_weight',
            resolution: 'trust_theirs',
            delta_kg: 1.4,
            ours: 22.0,
            theirs: 23.4,
            block: 'carrier_threshold_22_7_kg',
          },
        ],
      },
    },
    delivery: {
      retryCount: 0,
      retryMax: 8,
      status: 200,
      statusText: 'OK',
      latencyMs: 102,
      ackTimestamp: '2026-05-08T16:49:53Z',
    },
  },
  {
    name: 'shipment.adjustment.created',
    shortName: 'adjustment.created',
    id: 'evt_01HXGH7N4Q8C2K6Q4D1F3J5N7M',
    createdAt: '2026-05-08T16:49:54Z',
    deliveryId: 'f9a7d046-5b2c-4e1d-f6b8-0a2d3e7c5f96',
    idempotencyKey: '01HXGH7N4Q8C2K6Q4D1F3J5N7M',
    signature: 't=1778258994,v1=9c2f5a8d1b4e7c0f3a6d9b2e5c8f1a4d7b0e3c6a9d2f5b8e1c4a7d0f3b6e9c2a',
    headers: [],
    body: {
      id: 'evt_01HXGH7N4Q8C2K6Q4D1F3J5N7M',
      event: 'shipment.adjustment.created',
      created_at: '2026-05-08T16:49:54Z',
      data: {
        shipment_id: 'SHP-44023',
        merchant_id: 'A2WK1ZJ8L0XQ4P',
        adjustment_id: 'adj_01HXGH7N4Q8C2K6Q4D1F3J5N7M',
        adjustment_type: 'repack_required',
        billable_service: 'box_repack',
        amount_cents: 1200,
        currency: 'USD',
        triggered_by: 'evt_01HXGH7N4Q5T7Y4N2P9Z3K1M0D',
        notes: 'box_repack billable; FedEx threshold 22.7 kg exceeded by 0.7 kg; re-pack before re-induction',
      },
    },
    delivery: {
      retryCount: 0,
      retryMax: 8,
      status: 200,
      statusText: 'OK',
      latencyMs: 197,
      ackTimestamp: '2026-05-08T16:49:54Z',
    },
  },
]

// Inject headers (computed last so we don't repeat the constants in three
// places). Done once at module load.
function attachHeaders(events: WebhookEvent[]): WebhookEvent[] {
  return events.map((evt) => ({
    ...evt,
    headers: makeHeaders(
      evt.name,
      evt.idempotencyKey,
      evt.signature,
      evt.deliveryId
    ),
  }))
}

const eventsByExhibit: Record<string, WebhookEvent[]> = {
  box_id_null: attachHeaders(boxIdNullEvents),
  short_pick: attachHeaders(shortPickEvents),
  carrier_weight_rejected: attachHeaders(carrierWeightEvents),
}

/**
 * Look up the three webhook events for an exhibit. Returns a stable ref;
 * callers should not mutate the returned array.
 */
export function eventsFor(exhibit: Exhibit): WebhookEvent[] {
  return eventsByExhibit[exhibit.id] ?? []
}

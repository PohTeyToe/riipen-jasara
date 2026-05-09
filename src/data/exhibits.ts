// Reconcile Theater — preset exhibits.
//
// Three exhibits cycle through the demo. Each is a complete reconcile case:
// our prep record + Amazon's `listInboundPlanBoxes` response + the three
// divergence rows that should land in the center column. Phase 3 mounts only
// the default; Phase 6 wires the cycler.
//
// Exhibit semantics:
//   1. box_id_null
//      The PR #100 case (php-amzn-selling-partner-api v0.11.3, 2026-03-24).
//      Amazon returns `box_id: null` with `externalContainerIdentifier` set.
//      Our prep record has its own `MFC-` box id. Quantity diverges by 2.
//      Box weight diverges by 0.4 kg. Three divergences total.
//   2. short_pick
//      Box ids match (compound-key resolution does not apply). Operator
//      packed 24 units, Amazon scanned 22. Weight matches. One divergence.
//   3. carrier_weight_rejected
//      Carrier (FedEx) refused the box for exceeding 22.7 kg. Our scale
//      reads 22.0 kg; Amazon reads 23.4 kg. Quantity matches; box id
//      matches. One hard-block divergence (rose tier).

import type { Exhibit, FNSKU, ManifestBoxId } from '@/types'

// Helper constructors so the file reads as a fixture, not a wall of casts.
const mfc = (id: string): ManifestBoxId => id as ManifestBoxId
const fnsku = (id: string): FNSKU => id as FNSKU

// -- Exhibit 1: box_id_null (default) --------------------------------------
//
// SHP-44021. Default exhibit. Three divergences show in the center column:
//   - box_id          ours `MFC-44021-A` ↔ theirs `null` (+ externalContainerIdentifier `PB-44021-A`)
//   - quantity        ours 18 ↔ theirs 20
//   - box_weight      ours 12.6 kg ↔ theirs 13.0 kg
// Recommended resolution for box_id is `compound_key` (cite PR #100). The
// other two default to `trust_ours` until the operator decides.
const boxIdNull: Exhibit = {
  id: 'box_id_null',
  label: 'SHP-44021',
  description:
    'Amazon returned box_id: null with externalContainerIdentifier set. The PR #100 case.',
  ours: {
    id: 'SHP-44021',
    merchantId: 'A2WK1ZJ8L0XQ4P',
    channel: 'AMAZON_NA',
    fbaPlanId: 'FBA17XY8M2Q',
    manifest: [
      {
        boxId: mfc('MFC-44021-A'),
        externalContainerIdentifier: 'PB-44021-A',
        quantity: 18,
        boxWeight: { value: 12.6, unit: 'KG' },
        fnskus: [
          fnsku('X00ABCD123'),
          fnsku('X00EFGH456'),
          fnsku('X00IJKL789'),
        ],
      },
      {
        boxId: mfc('MFC-44021-B'),
        externalContainerIdentifier: 'PB-44021-B',
        quantity: 16,
        boxWeight: { value: 11.4, unit: 'KG' },
        fnskus: [fnsku('X00MNOP012'), fnsku('X00QRST345')],
      },
    ],
    audit: [
      {
        timestamp: '2026-05-08T19:39:14Z',
        actor: 'abdallah',
        action: 'opened',
        subject: 'SHP-44021',
        note: 'shipment.exception.opened on Amazon payload mismatch',
        eventId: 'evt_01HXGM4K7P0Z3J9R8X2A1QB6TZ',
      },
    ],
  },
  theirs: {
    boxes: [
      {
        boxId: null,
        externalContainerIdentifier: 'PB-44021-A',
        quantity: 20,
        weight: { value: 13.0, unit: 'KG' },
        items: [
          { fnsku: fnsku('X00ABCD123'), quantity: 8 },
          { fnsku: fnsku('X00EFGH456'), quantity: 6 },
          { fnsku: fnsku('X00IJKL789'), quantity: 6 },
        ],
      },
      {
        boxId: 'FBA-BOX-44021-B',
        externalContainerIdentifier: 'PB-44021-B',
        quantity: 16,
        weight: { value: 11.4, unit: 'KG' },
        items: [
          { fnsku: fnsku('X00MNOP012'), quantity: 9 },
          { fnsku: fnsku('X00QRST345'), quantity: 7 },
        ],
      },
    ],
    pagination: { nextToken: null },
  },
  theirsMeta: {
    requestId: 'a8f2d1c4-7b3e-4f15-9c8d-2e1a4b6c7f93',
    serverTime: '2026-05-08T19:41:21Z',
  },
  divergences: [
    {
      field: 'box_id',
      oursValue: 'MFC-44021-A',
      theirsValue: 'null',
      severity: 'amber',
      recommendedResolution: 'compound_key',
      note: 'Amazon omitted box_id; reconcile via externalContainerIdentifier (PR #100, v0.11.3).',
    },
    {
      field: 'quantity',
      oursValue: '18',
      theirsValue: '20',
      severity: 'amber',
      recommendedResolution: 'trust_ours',
      note: 'Manifest packed at 18; Amazon scanned 20; likely overscan on inbound belt.',
    },
    {
      field: 'box_weight',
      oursValue: '12.6 kg',
      theirsValue: '13.0 kg',
      severity: 'info',
      recommendedResolution: 'trust_theirs',
      note: 'Within Amazon\'s 0.5 kg tolerance; their scale is the system of record for billing.',
    },
  ],
}

// -- Exhibit 2: short_pick -------------------------------------------------
//
// SHP-44022. Box ids match cleanly. Operator's manifest shows 24 units packed;
// Amazon's inbound scan reports 22. Weight matches (both 9.8 kg). One
// divergence: quantity, severity amber, recommended `trust_ours` because the
// short is on Amazon's side (under-scan, not over-pack).
const shortPick: Exhibit = {
  id: 'short_pick',
  label: 'SHP-44022',
  description: 'Quantity short on Amazon scan; box id and weight match.',
  ours: {
    id: 'SHP-44022',
    merchantId: 'A2WK1ZJ8L0XQ4P',
    channel: 'AMAZON_NA',
    fbaPlanId: 'FBA17XY8M2Q',
    manifest: [
      {
        boxId: mfc('MFC-44022-A'),
        externalContainerIdentifier: 'PB-44022-A',
        quantity: 24,
        boxWeight: { value: 9.8, unit: 'KG' },
        fnskus: [fnsku('X00UVWX678'), fnsku('X00YZAB901')],
      },
    ],
    audit: [
      {
        timestamp: '2026-05-08T18:12:41Z',
        actor: 'abdallah',
        action: 'opened',
        subject: 'SHP-44022',
        note: 'shipment.exception.opened on quantity short',
        eventId: 'evt_01HXGJ8M3R5Y4K2N7Z9P0WB1VT',
      },
    ],
  },
  theirs: {
    boxes: [
      {
        boxId: 'FBA-BOX-44022-A',
        externalContainerIdentifier: 'PB-44022-A',
        quantity: 22,
        weight: { value: 9.8, unit: 'KG' },
        items: [
          { fnsku: fnsku('X00UVWX678'), quantity: 12 },
          { fnsku: fnsku('X00YZAB901'), quantity: 10 },
        ],
      },
    ],
    pagination: { nextToken: null },
  },
  theirsMeta: {
    requestId: 'b9e1d2c3-4f5a-4b8c-9d6e-2f7a1c4b8d56',
    serverTime: '2026-05-08T18:14:03Z',
  },
  divergences: [
    {
      field: 'quantity',
      oursValue: '24',
      theirsValue: '22',
      severity: 'amber',
      recommendedResolution: 'trust_ours',
      note: 'Manifest signed at 24; Amazon under-scanned by 2. File a recount claim.',
    },
  ],
}

// -- Exhibit 3: carrier_weight_rejected ------------------------------------
//
// SHP-44023. FedEx refused the box at the carrier weight threshold (22.7 kg).
// Our scale recorded 22.0 kg at pack time; Amazon scanned 23.4 kg at receive.
// The divergence is on box weight, severity `block` (rose tier — hard block,
// not amber). Quantity and box id match. Resolution: `trust_theirs` because
// the carrier is the binding party for refusal.
const carrierWeightRejected: Exhibit = {
  id: 'carrier_weight_rejected',
  label: 'SHP-44023',
  description: 'FedEx rejected the box for exceeding 22.7 kg threshold; weights diverge.',
  ours: {
    id: 'SHP-44023',
    merchantId: 'A2WK1ZJ8L0XQ4P',
    channel: 'AMAZON_NA',
    fbaPlanId: 'FBA17XY8M2Q',
    manifest: [
      {
        boxId: mfc('MFC-44023-A'),
        externalContainerIdentifier: 'PB-44023-A',
        quantity: 32,
        boxWeight: { value: 22.0, unit: 'KG' },
        fnskus: [fnsku('X00CDEF234'), fnsku('X00GHIJ567')],
      },
    ],
    audit: [
      {
        timestamp: '2026-05-08T16:48:06Z',
        actor: 'abdallah',
        action: 'opened',
        subject: 'SHP-44023',
        note: 'shipment.exception.opened on carrier rejection (FedEx, weight)',
        eventId: 'evt_01HXGH7N4Q6X3M1N8Y2K9V0BCM',
      },
    ],
  },
  theirs: {
    boxes: [
      {
        boxId: 'FBA-BOX-44023-A',
        externalContainerIdentifier: 'PB-44023-A',
        quantity: 32,
        weight: { value: 23.4, unit: 'KG' },
        items: [
          { fnsku: fnsku('X00CDEF234'), quantity: 18 },
          { fnsku: fnsku('X00GHIJ567'), quantity: 14 },
        ],
      },
    ],
    pagination: { nextToken: null },
  },
  theirsMeta: {
    requestId: 'c0d2e3f4-5a6b-4c7d-8e9f-1a2b3c4d5e67',
    serverTime: '2026-05-08T16:49:52Z',
  },
  divergences: [
    {
      field: 'box_weight',
      oursValue: '22.0 kg',
      theirsValue: '23.4 kg',
      severity: 'block',
      recommendedResolution: 'trust_theirs',
      note: 'FedEx threshold 22.7 kg. Box exceeds. Re-pack required before re-induction.',
    },
  ],
}

export const exhibits: Exhibit[] = [boxIdNull, shortPick, carrierWeightRejected]

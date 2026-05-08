# Outbound Shipment Exception Tagging: Brief

> Concept-level mock built solo as a Riipen application artifact. Mock data only, not derived from any internal source. Not affiliated with PrepBusiness or Jasara Technology. Endpoint shapes and field lists are inferences from public domain reading, not their schema.

## Problem statement (warehouse-operator language)

A 3PL ships a few thousand parcels a week and a slice always goes sideways. Pick comes up short. A box gets crushed under a pallet. A label gets swapped at the print station. The carrier rejects a parcel for a weight or dangerous-goods declaration. The buyer's address fails validation and the parcel comes back. Right now the operator catches it in a Slack message, fixes it on the floor, and the fact that it happened never lands anywhere a manager can read on Monday morning. There's no shared vocabulary for what broke, no actor on the fix, and no record that the same SKU broke twice last month.

This concept gives the floor a small surface to tag a parcel with one of five kinds of break, leave a free-text note, and have every transition land in an audit trail with actor and timestamp. Two screens, no admin chrome, nothing the operator has to learn.

## Data model

Three entities, narrow on purpose.

```
Shipment 1---N ShipmentException 1---N ExceptionEvent
```

### Shipment
| field | type | note |
|-|-|-|
| id | string | external shipment id, e.g. SHP-10421 |
| destinationName | string | business or buyer name |
| destinationCity, destinationRegion, destinationCountry | string | normalized address parts |
| carrier | enum | FedEx, UPS, USPS, Canada Post, DHL |
| trackingNumber | string | carrier-issued |
| status | enum | picked, packed, shipped, delivered, returned, held |
| shipDate | timestamp | when it left the dock |
| lastEventAt | timestamp | denormalized, written by trigger or app layer |

### ShipmentException
| field | type | note |
|-|-|-|
| id | string | EXC- prefix |
| shipmentId | FK | Shipment.id |
| type | enum | short, damaged, mislabeled, carrier_rejected, address_issue |
| state | enum | open, investigating, resolved, reshipped, refunded, closed |
| severity | enum | low, medium, high (derived from type + state) |
| openedAt | timestamp | first event |

### ExceptionEvent
| field | type | note |
|-|-|-|
| id | string | EVT- prefix |
| exceptionId | FK | ShipmentException.id |
| timestamp | timestamp | server-set |
| actorName | string | denormalized from a User table in production |
| priorState | enum, nullable | null on the first event |
| nextState | enum | new state after this event |
| note | string, max ~280 chars | free-text |

State on `ShipmentException` is derived from the latest event's `nextState`. Storing it on the row is a denormalization the read path will thank you for.

## Two-screen flow

1. **Shipments list.** Operator filters to their carrier or the one exception type that's been hot today. Sticky header keeps the filter visible while scrolling. Empty state, loading skeleton, retry on error, all visible. Row click opens detail.
2. **Shipment detail.** Header shows the shipment and its current status. The exceptions sidebar lists every exception on the parcel, color-coded by severity. The audit trail on the main panel reads top to bottom, one entry per transition, actor and timestamp on every line. The add-note form at the bottom writes a new event and updates the exception's state.

The whole thing is keyboard-walkable. Arrow keys move between rows, enter opens.

## REST sketch

```
GET  /shipments                          ?type=damaged&q=portland&limit=50
GET  /shipments/:id                      includes nested exceptions + events
POST /shipments/:id/exceptions           body: { type, openingNote }
POST /exceptions/:id/events              body: { actorId, nextState, note }
```

Notes:
- `actorId` from session in production, `actorName` rendered from the user join.
- `severity` is read-only on the API. The server resolves it from `type` and `state` so two clients can't disagree.
- Pagination on the list endpoint is cursor-based once the table grows.

## Test cases

| # | input | expected |
|-|-|-|
| 1 | `GET /shipments?type=short` | only shipments with at least one `type=short` exception, sorted by `lastEventAt` desc |
| 2 | `POST /shipments/SHP-10425/exceptions` with `type=damaged, openingNote="crushed left face"` | 201, returns new exception in `state=open`; shipment.lastEventAt updated |
| 3 | `POST /exceptions/EXC-44021/events` with `nextState=resolved, note="reshipped under SHP-10488"` | 201, exception.state becomes `resolved`; new event appended; previous events unchanged |
| 4 | filter "all" with no shipments matching | UI shows empty state with "No shipments matching filter" and a clear-filter button |
| 5 | submit add-note form with empty actor or empty note | form blocks, inline error, no event written, audit trail unchanged |

## Rollout note: backfill on historical shipments

Backfill is the rollout question I'd want to land first.

The cohort decision is whether historical shipments get an empty `exceptions` array (clean slate, the data team only sees the new tagging from go-live forward) or whether ops backfills the last 60 days from existing Slack threads, claims tickets, and carrier dispute records. Clean slate is faster to ship and avoids low-confidence data, but the first month of analytics has nothing to compare against. Backfill makes "exception rate trended down 12%" a real claim by week six, but it asks ops for time they don't have.

My read: ship clean slate to operators, run a parallel one-time job that creates `ShipmentException` rows from claims tickets only (not Slack, too lossy) for the last 90 days, mark them `source=backfilled` on the row, and exclude backfilled rows from any bonus or KPI calculation for the first quarter. That gives the data team a baseline and gives ops a clean operational view at the same time.

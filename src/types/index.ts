// Core domain types for the outbound exception tagging concept.
// Concept-level only. Not derived from any internal source.

export type ExceptionType =
  | 'short'
  | 'damaged'
  | 'mislabeled'
  | 'carrier_rejected'
  | 'address_issue'

export type ExceptionSeverity = 'low' | 'medium' | 'high'

export type ExceptionState =
  | 'open'
  | 'investigating'
  | 'resolved'
  | 'reshipped'
  | 'refunded'
  | 'closed'

export type ShipmentStatus =
  | 'picked'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'returned'
  | 'held'

export type Carrier =
  | 'FedEx'
  | 'UPS'
  | 'USPS'
  | 'Canada Post'
  | 'DHL'

export interface ExceptionTypeMeta {
  slug: ExceptionType
  label: string
  severity: ExceptionSeverity
  description: string
}

export interface ExceptionEvent {
  id: string
  exceptionId: string
  timestamp: string // ISO
  actorName: string
  priorState: ExceptionState | null
  nextState: ExceptionState
  note: string
}

export interface ShipmentException {
  id: string
  shipmentId: string
  type: ExceptionType
  state: ExceptionState
  severity: ExceptionSeverity
  openedAt: string
  events: ExceptionEvent[]
}

export interface Shipment {
  id: string
  destinationName: string
  destinationCity: string
  destinationRegion: string
  destinationCountry: 'US' | 'CA'
  carrier: Carrier
  trackingNumber: string
  status: ShipmentStatus
  shipDate: string
  lastEventAt: string
  exceptions: ShipmentException[]
}

export type LoadState = 'idle' | 'loading' | 'ready' | 'error'

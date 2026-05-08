import type { ExceptionTypeMeta } from '@/types'

export const EXCEPTION_TYPES: ExceptionTypeMeta[] = [
  {
    slug: 'short',
    label: 'Short',
    severity: 'medium',
    description: 'Pick count came up under the order quantity at packout.'
  },
  {
    slug: 'damaged',
    label: 'Damaged',
    severity: 'high',
    description: 'Goods damaged in handling, pack, or transit.'
  },
  {
    slug: 'mislabeled',
    label: 'Mislabeled',
    severity: 'medium',
    description: 'Carrier or order label does not match the contents.'
  },
  {
    slug: 'carrier_rejected',
    label: 'Carrier rejected',
    severity: 'high',
    description: 'Carrier refused the parcel at pickup or scan-in.'
  },
  {
    slug: 'address_issue',
    label: 'Address issue',
    severity: 'low',
    description: 'Destination address failed validation or was returned undeliverable.'
  }
]

export const EXCEPTION_TYPE_BY_SLUG: Record<string, ExceptionTypeMeta> =
  Object.fromEntries(EXCEPTION_TYPES.map((t) => [t.slug, t]))

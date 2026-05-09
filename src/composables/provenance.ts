// provenance.ts — shared hover state for the Phase 4 connector lines.
//
// Three surfaces care about which field is "active":
//   - LeftRecordCard  (highlights the source row)
//   - RightAmazonPayloadCard (highlights the source JSON line)
//   - DiffColumn (highlights the diff row + opens the tooltip)
//   - ConnectorOverlay (draws the SVG bezier between source and diff row)
//
// They all read the same active-field ref so a hover from any side
// lights up the other side. This is wow #2.

import { ref, type Ref } from 'vue'
import type { DivergenceField } from '@/types'

export type FieldKind = DivergenceField['kind']

/** Which surface initiated the hover. */
export type HoverSource = 'ours' | 'theirs' | 'diff'

export interface ProvenanceState {
  /** Current active field, or null when nothing is hovered. */
  activeField: Ref<FieldKind | null>
  /** Which surface initiated the hover (used to bias connector start). */
  source: Ref<HoverSource | null>
  /** Activate hover on a field. */
  hoverIn: (field: FieldKind, source: HoverSource) => void
  /** Clear the active hover (only if the current source matches). */
  hoverOut: (field: FieldKind, source: HoverSource) => void
  /** Force-clear the active hover regardless of which source set it. */
  clearAll: () => void
}

export function useProvenance(): ProvenanceState {
  const activeField = ref<FieldKind | null>(null)
  const source = ref<HoverSource | null>(null)

  function hoverIn(field: FieldKind, src: HoverSource): void {
    activeField.value = field
    source.value = src
  }

  function hoverOut(field: FieldKind, src: HoverSource): void {
    if (activeField.value === field && source.value === src) {
      activeField.value = null
      source.value = null
    }
  }

  function clearAll(): void {
    activeField.value = null
    source.value = null
  }

  return { activeField, source, hoverIn, hoverOut, clearAll }
}

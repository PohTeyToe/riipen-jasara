// resolutions.ts — operator's per-field resolution choices.
//
// Each diff row commits to one of three rules: trust_ours, trust_theirs,
// or compound_key. Compound_key is only valid for box_id (the PR #100
// case) — for other fields the panel hides that option.
//
// Once every diff row has a committed resolution, the App.vue
// orchestrator advances the phase clock to `all-resolved`. AuditRow
// then reads back the committed resolutions to format its note line.

import { ref, computed, type Ref } from 'vue'
import type { DivergenceRow } from '@/types'

export type ResolutionRule = DivergenceRow['recommendedResolution']
export type FieldKey = DivergenceRow['field']

export interface ResolutionStore {
  /** Map of field → committed rule. Unset fields are absent. */
  committed: Ref<Partial<Record<FieldKey, ResolutionRule>>>
  /** Which row's panel is currently open, or null. */
  openPanel: Ref<FieldKey | null>
  /** Open the panel for a row (closes any other open panel). */
  open: (field: FieldKey) => void
  /** Close any open panel. */
  close: () => void
  /** Commit a resolution rule for a field. */
  commit: (field: FieldKey, rule: ResolutionRule) => void
  /** Reset all committed resolutions (Phase 6 cycler). */
  reset: () => void
  /** Returns true if every divergence row has a committed resolution. */
  allCommitted: (rows: DivergenceRow[]) => boolean
}

export function useResolutions(): ResolutionStore {
  const committed = ref<Partial<Record<FieldKey, ResolutionRule>>>({})
  const openPanel = ref<FieldKey | null>(null)

  function open(field: FieldKey): void {
    openPanel.value = openPanel.value === field ? null : field
  }
  function close(): void {
    openPanel.value = null
  }
  function commit(field: FieldKey, rule: ResolutionRule): void {
    committed.value = { ...committed.value, [field]: rule }
    openPanel.value = null
  }
  function reset(): void {
    committed.value = {}
    openPanel.value = null
  }
  function allCommitted(rows: DivergenceRow[]): boolean {
    if (rows.length === 0) return false
    return rows.every((r) => committed.value[r.field] !== undefined)
  }

  // Suppress unused-export-warning by binding computed readers if needed.
  // (Kept for future API parity; not currently consumed externally.)
  void computed(() => Object.keys(committed.value).length)

  return { committed, openPanel, open, close, commit, reset, allCommitted }
}

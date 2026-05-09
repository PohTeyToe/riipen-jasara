<script setup lang="ts">
import { computed, watch, ref, onBeforeUnmount } from 'vue'
import type { DivergenceRow, Exhibit } from '@/types'
import type { Phase } from '@/composables/phaseClock'
import type { FieldKind, HoverSource } from '@/composables/provenance'
import type { ResolutionRule, FieldKey } from '@/composables/resolutions'
import ResolutionPanel from './ResolutionPanel.vue'

/**
 * DiffColumn — center column straddling the canvas hairline.
 *
 * Phase 4 wires the staggered materialization (DESIGN.md §5.4):
 *   row 1 starts at t=0
 *   row 2 starts at t=80ms
 *   row 3 starts at t=160ms
 *   each row: 240ms ease-in, opacity 0→1, translateY(4px)→0
 *
 * Click a row → ResolutionPanel opens beneath it. Click another row →
 * the previous panel closes. Commit a rule on a row → chip animates to
 * the committed state, panel closes, row's `resolved` flag flips.
 *
 * Hover a row → emits `hover-field` so App.vue can route to the
 * provenance overlay (connector lines + tooltip on cards).
 *
 * Reduced motion: rows appear instantly without slide. No stagger.
 */

interface Props {
  exhibit: Exhibit
  phase: Phase
  reduced: boolean
  /** Map of field → committed rule. Undefined = pending. */
  committed: Partial<Record<FieldKey, ResolutionRule>>
  /** Currently open panel, or null. */
  openPanel: FieldKey | null
  /** Active provenance field, if any. */
  activeField: FieldKind | null
}
interface Emits {
  (e: 'open-panel', field: FieldKey): void
  (e: 'close-panel'): void
  (e: 'commit', field: FieldKey, rule: ResolutionRule): void
  (e: 'hover-field', field: FieldKind | null, src: HoverSource): void
  (e: 'diffs-arrived'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

function severityGlyph(s: DivergenceRow['severity']): string {
  switch (s) {
    case 'block':
      return '!'
    case 'amber':
      return '~'
    case 'info':
      return '≈'
  }
}

function severityClass(s: DivergenceRow['severity']): string {
  return `sev-${s}`
}

function resolutionLabel(r: DivergenceRow['recommendedResolution']): string {
  switch (r) {
    case 'compound_key':
      return 'compound key'
    case 'trust_ours':
      return 'trust ours'
    case 'trust_theirs':
      return 'trust theirs'
  }
}

// Staggered arrival -------------------------------------------------------
//
// `arrived[i]` flips to true on the per-row stagger schedule once the
// phase clock enters `diffs-arriving`. Reduced motion skips the stagger
// entirely.
const arrived = ref<boolean[]>([])
const timeouts: number[] = []

function clearTimers(): void {
  while (timeouts.length) {
    const t = timeouts.pop()
    if (t !== undefined) window.clearTimeout(t)
  }
}

watch(
  () => [props.phase, props.exhibit.id] as const,
  ([phase]) => {
    clearTimers()
    const count = props.exhibit.divergences.length
    if (
      phase === 'idle' ||
      phase === 'typing-header' ||
      phase === 'typing-body'
    ) {
      arrived.value = new Array(count).fill(false)
      return
    }
    if (props.reduced) {
      arrived.value = new Array(count).fill(true)
      return
    }
    if (phase === 'diffs-arriving') {
      // Schedule each row's arrival with an 80ms stagger.
      arrived.value = new Array(count).fill(false)
      props.exhibit.divergences.forEach((_, i) => {
        const t = window.setTimeout(() => {
          arrived.value = arrived.value.map((v, j) => (j === i ? true : v))
        }, i * 80)
        timeouts.push(t)
      })
      // Final arrival completes when last row's animation finishes
      // (last row started at (count-1)*80, runs for 240ms).
      const totalMs = (count - 1) * 80 + 240
      const advT = window.setTimeout(() => {
        emit('close-panel') // ensure clean state
        // App.vue listens for `diffs-arrived` via a separate emit.
        emitDiffsArrived()
      }, totalMs + 20)
      timeouts.push(advT)
    } else {
      // awaiting-resolutions or all-resolved: rows stay visible
      arrived.value = new Array(count).fill(true)
    }
  },
  { immediate: true }
)

function emitDiffsArrived(): void {
  emit('diffs-arrived')
}

onBeforeUnmount(() => {
  clearTimers()
})

// Row interaction ---------------------------------------------------------
function onRowClick(field: FieldKey): void {
  // Cannot interact until diffs have arrived.
  if (
    props.phase !== 'awaiting-resolutions' &&
    props.phase !== 'all-resolved'
  ) {
    return
  }
  // Can't reopen a committed row's panel.
  if (props.committed[field] !== undefined) return
  if (props.openPanel === field) {
    emit('close-panel')
  } else {
    emit('open-panel', field)
  }
}

function onRowHover(field: FieldKey, isEnter: boolean): void {
  if (isEnter) emit('hover-field', field, 'diff')
  else emit('hover-field', null, 'diff')
}

function onCommit(field: FieldKey, rule: ResolutionRule): void {
  emit('commit', field, rule)
}

const interactiveReady = computed(
  () =>
    props.phase === 'awaiting-resolutions' || props.phase === 'all-resolved'
)
</script>

<template>
  <section
    class="diff-column"
    aria-label="Field-level divergences"
    :data-phase="phase"
  >
    <header class="diff-header">
      <p class="micro-label">DIVERGENCES</p>
      <span class="diff-count">{{ exhibit.divergences.length }}</span>
    </header>

    <ul class="diff-list">
      <template v-for="(row, idx) in exhibit.divergences" :key="row.field">
        <li
          class="diff-row"
          :class="[
            severityClass(row.severity),
            {
              'is-arrived': arrived[idx],
              'is-active': activeField === row.field,
              'is-resolved': committed[row.field] !== undefined,
              'is-interactive': interactiveReady,
              'panel-open': openPanel === row.field,
            },
          ]"
          tabindex="0"
          :data-field="row.field"
          :data-committed="committed[row.field] ?? null"
          @click="onRowClick(row.field)"
          @keydown.enter.prevent="onRowClick(row.field)"
          @keydown.space.prevent="onRowClick(row.field)"
          @mouseenter="onRowHover(row.field, true)"
          @mouseleave="onRowHover(row.field, false)"
          @focusin="onRowHover(row.field, true)"
          @focusout="onRowHover(row.field, false)"
        >
          <span
            class="sev-glyph"
            :class="severityClass(row.severity)"
            aria-hidden="true"
          >{{ committed[row.field] ? '=' : severityGlyph(row.severity) }}</span>

          <span class="field-name">{{ row.field }}</span>

          <span class="value-pair">
            <span class="ours-value" :title="row.oursValue">{{ row.oursValue }}</span>
            <span class="vs" aria-hidden="true">↔</span>
            <span class="theirs-value" :title="row.theirsValue">{{ row.theirsValue }}</span>
          </span>

          <span class="resolution-hint">{{ resolutionLabel(row.recommendedResolution) }}</span>
        </li>
        <li
          v-if="openPanel === row.field"
          class="panel-row"
          :data-field="row.field"
        >
          <ResolutionPanel
            :row="row"
            :committed="committed[row.field]"
            @commit="(rule) => onCommit(row.field, rule)"
            @close="emit('close-panel')"
          />
        </li>
      </template>
    </ul>
  </section>
</template>

<style scoped>
.diff-column {
  position: relative;
  height: 100%;
  padding: 16px 12px;
  background: transparent;
}

.diff-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 4px 12px 4px;
}
.micro-label {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--t3);
  text-transform: uppercase;
}
.diff-count {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  color: var(--t2);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}

.diff-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* Row container — DESIGN.md §6.3 bridges canvases via outward shadows.
   Materialization (DESIGN.md §5.4): opacity 0 + translateY(4px) until
   `is-arrived` flips to true, then ease-in to opacity 1 + translateY(0).
   240ms is var(--dur-3); 80ms stagger is owned by the watch above. */
.diff-row {
  display: grid;
  grid-template-columns: 16px auto minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
  height: 32px;
  padding: 0 10px;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 18px;
  color: var(--t2);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
  background: rgba(255, 255, 255, 0.012);
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-left: 1.5px solid transparent;
  border-radius: 3px;
  cursor: default;
  opacity: 0;
  transform: translateY(4px);
  transition: opacity var(--dur-3) var(--ease-in),
    transform var(--dur-3) var(--ease-in),
    background var(--dur-1) var(--ease-in),
    border-color var(--dur-1) var(--ease-in);
  box-shadow:
    -12px 0 12px -12px rgba(255, 255, 255, 0.02),
    12px 0 12px -12px rgba(0, 0, 0, 0.20);
}
.diff-row.is-arrived {
  opacity: 1;
  transform: translateY(0);
}
.diff-row.is-interactive {
  cursor: pointer;
}
.diff-row.is-interactive:hover {
  background: rgba(255, 255, 255, 0.04);
  border-color: rgba(255, 255, 255, 0.08);
}
.diff-row.is-active {
  background: rgba(22, 166, 121, 0.06);
  border-color: rgba(22, 166, 121, 0.32);
}
.diff-row.is-resolved {
  /* DESIGN.md §3.3 + §8.5 + §10 — resolved row carries 1.5px teal left
     edge; thicker than the default 1px to match the divergence stripe
     weight on unresolved rows. */
  border-left-width: 1.5px;
  border-left-color: var(--accent-teal);
  background: rgba(22, 166, 121, 0.04);
}
/* DESIGN.md §8.5 — resolved row's TWO affordances are teal color AND
   tier-1 weight on the resolved value. `data-committed` carries the
   committed rule so we can target the right side of the value pair. */
.diff-row.is-resolved[data-committed='trust_ours'] .ours-value,
.diff-row.is-resolved[data-committed='trust_theirs'] .theirs-value,
.diff-row.is-resolved[data-committed='compound_key'] .ours-value,
.diff-row.is-resolved[data-committed='compound_key'] .theirs-value {
  color: var(--t1);
  font-weight: 600;
}
/* Phase 7 P2 #6 — once a row is resolved, the recommendedResolution
   micro-label is no longer a hint; fade it back to t3 so the resolved
   value reads as the row's takeaway. */
.diff-row.is-resolved .resolution-hint {
  color: var(--t3);
}
.diff-row.panel-open {
  background: rgba(22, 166, 121, 0.06);
  border-color: rgba(22, 166, 121, 0.32);
}
.diff-row.sev-amber:not(.is-resolved) {
  border-left-color: var(--diverge-amber);
}
.diff-row.sev-block:not(.is-resolved) {
  border-left-color: var(--block-rose);
}
.diff-row.sev-info:not(.is-resolved) {
  border-left-color: rgba(22, 166, 121, 0.32);
}
.diff-row.is-resolved .sev-glyph {
  color: var(--accent-teal);
}

@media (prefers-reduced-motion: reduce) {
  .diff-row {
    transition: none;
    transform: none;
  }
  .diff-row:not(.is-arrived) {
    /* Reduced-motion: skip the slide entirely. */
    opacity: 1;
  }
}

.sev-glyph {
  display: grid;
  place-items: center;
  width: 16px;
  font-weight: 500;
  font-size: 13px;
}
.sev-glyph.sev-amber {
  color: var(--diverge-amber);
}
.sev-glyph.sev-block {
  color: var(--block-rose);
}
.sev-glyph.sev-info {
  color: var(--accent-teal-soft);
}

.field-name {
  color: var(--t1);
  font-weight: 500;
  white-space: nowrap;
}

.value-pair {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}
.value-pair .ours-value,
.value-pair .theirs-value {
  overflow: hidden;
  text-overflow: ellipsis;
}
.ours-value {
  text-align: right;
  color: var(--t2);
}
.theirs-value {
  text-align: left;
  color: var(--t2);
}
.vs {
  color: var(--t3);
  font-size: 11px;
}

.resolution-hint {
  font-size: 10px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--t3);
  white-space: nowrap;
  padding: 2px 0 2px 8px;
  border-left: 1px solid rgba(122, 129, 142, 0.16);
  font-weight: 500;
}
.diff-row.is-interactive:hover .resolution-hint {
  color: var(--t2);
}

/* Panel row — slot below the row when its panel is open. Inherits the
   bridging shadow but sits at row width. */
.panel-row {
  list-style: none;
  margin: -4px 0 4px 0;
  padding: 0 10px;
}
</style>

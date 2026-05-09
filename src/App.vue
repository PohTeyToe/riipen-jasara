<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import AboutDialog from './components/AboutDialog.vue'
import AuditRow from './components/AuditRow.vue'
import LeftRecordCard from './components/LeftRecordCard.vue'
import RightAmazonPayloadCard from './components/RightAmazonPayloadCard.vue'
import DiffColumn from './components/DiffColumn.vue'
import ShipmentHeader from './components/ShipmentHeader.vue'
import ConnectorOverlay from './components/ConnectorOverlay.vue'
import WebhookDrawer from './components/WebhookDrawer.vue'
import { exhibits } from '@/data/exhibits'
import { eventsFor } from '@/data/webhookEvents'
import { usePhaseClock } from '@/composables/phaseClock'
import { useProvenance, type FieldKind, type HoverSource } from '@/composables/provenance'
import { useResolutions, type ResolutionRule, type FieldKey } from '@/composables/resolutions'
import type { AuditEntry, DivergenceRow } from '@/types'

/**
 * App.vue — Reconcile Theater shell + Phase 4 timing controller.
 *
 * Phase 4 lifts the animation state machine into App.vue. A simple
 * machine drives the entire 90-second flow:
 *
 *   idle → typing-header → typing-body → diffs-arriving →
 *   awaiting-resolutions → all-resolved
 *
 * Page mount kicks off the sequence. Each phase advances on completion
 * (or, for awaiting-resolutions, when all rows are committed). A page
 * reload re-runs the whole sequence cleanly.
 *
 * Composables wire the cross-component state:
 *   - usePhaseClock        — current phase + reduced-motion check
 *   - useProvenance        — active hover field (cards ↔ diff column)
 *   - useResolutions       — per-field committed rules + open panel
 */

const aboutOpen = ref(false)
const exhibitIndex = ref(0)
const currentExhibit = computed(() => exhibits[exhibitIndex.value])
const drawerOpen = ref(false)
/** True during the cross-fade window between exhibits (Phase 6 cycler). */
const cycling = ref(false)

// settle pause between last resolution committed and audit row write;
// intentionally outside the four-token motion ladder because it's
// sequencing not theatre
const RESOLUTION_SETTLE_MS = 280
// audit row writes its content over AUDIT_BUDGET_MS (=1000ms, see
// AuditRow.vue). Drawer opens immediately after the row finishes; this
// constant anchors that handoff so the next agent doesn't re-litigate.
const AUDIT_TO_DRAWER_MS = 1100
// Cycler fade window: matches --dur-2 (DESIGN.md §5). Named here so it's
// clear the swap happens at the end of the fade, not as a magic number.
const CYCLE_FADE_MS = 180
// Cycler restart gap: 100ms after fade-end, the typewriter restarts.
// Sequencing literal, not theatre — same precedent as RESOLUTION_SETTLE_MS
// (Phase 4.5) and AUDIT_TO_DRAWER_MS (Phase 5). Total transition window
// is CYCLE_FADE_MS + 100 = 280ms.
const CYCLE_RESTART_MS = 280

const clock = usePhaseClock()
const provenance = useProvenance()
const resolutions = useResolutions()

/** Tracks the timeouts spawned by `cycleExhibit` so we can cancel them
 *  on a fast double-click and avoid stale timers leaking across cycles. */
const cycleTimeouts: number[] = []
function clearCycleTimers(): void {
  while (cycleTimeouts.length) {
    const t = cycleTimeouts.pop()
    if (t !== undefined) window.clearTimeout(t)
  }
}

onMounted(() => {
  clock.start()
})

// Phase advancement -------------------------------------------------------
function onHeaderTyped(): void {
  if (clock.phase.value === 'typing-header') clock.advance('typing-body')
}
function onBodyTyped(): void {
  if (clock.phase.value === 'typing-body') clock.advance('diffs-arriving')
}
function onDiffsArrived(): void {
  if (clock.phase.value === 'diffs-arriving')
    clock.advance('awaiting-resolutions')
}

// Reduced-motion variant — when the clock starts in `awaiting-resolutions`
// we still need to ensure the right card and diffs render statically. The
// child components handle that via their own watches; nothing here.

// Resolutions: commit + auto-advance ----------------------------------------
function onCommit(field: FieldKey, rule: ResolutionRule): void {
  resolutions.commit(field, rule)
}

watch(
  () => resolutions.committed.value,
  () => {
    if (clock.phase.value !== 'awaiting-resolutions') return
    if (resolutions.allCommitted(currentExhibit.value.divergences)) {
      // Tiny tick before flipping so the operator sees the last chip's
      // committed state for a moment before the audit row writes.
      window.setTimeout(() => clock.advance('all-resolved'), RESOLUTION_SETTLE_MS)
    }
  },
  { deep: true }
)

// Live audit entry: built from committed resolutions ------------------------
//
// Generated only once when phase transitions into `all-resolved`. Stable
// timestamp + ULID so screenshots don't jitter.
const dynamicAudit = ref<AuditEntry | null>(null)

watch(
  () => clock.phase.value,
  (next) => {
    if (next === 'all-resolved') {
      dynamicAudit.value = buildAuditEntry(
        currentExhibit.value.divergences,
        resolutions.committed.value
      )
      // Once the audit row has written, fire the drawer.
      if (clock.reduced.value) {
        drawerOpen.value = true
        clock.advance('webhooks-firing')
      } else {
        window.setTimeout(() => {
          if (clock.phase.value === 'all-resolved') {
            drawerOpen.value = true
            clock.advance('webhooks-firing')
          }
        }, AUDIT_TO_DRAWER_MS)
      }
    }
    if (next === 'idle') {
      dynamicAudit.value = null
      drawerOpen.value = false
      resolutions.reset()
    }
  }
)

// Webhook drawer wiring -----------------------------------------------------
const webhookEvents = computed(() => eventsFor(currentExhibit.value))

function onDrawerStreamed(): void {
  if (clock.phase.value === 'webhooks-firing') {
    clock.advance('flow-complete')
  }
}

function onDrawerClose(): void {
  drawerOpen.value = false
}

function onAuditClick(): void {
  // Once the flow has progressed past resolutions, clicking the audit row
  // re-opens the drawer (one of the few permitted user-driven motions).
  if (
    !drawerOpen.value &&
    (clock.phase.value === 'webhooks-firing' ||
      clock.phase.value === 'flow-complete')
  ) {
    drawerOpen.value = true
  }
}

const auditClickable = computed(
  () =>
    !drawerOpen.value &&
    (clock.phase.value === 'webhooks-firing' ||
      clock.phase.value === 'flow-complete')
)

// Cycler --------------------------------------------------------------------
// The "Load another exception" pill becomes interactive once the typewriter
// has finished landing (phase === awaiting-resolutions or beyond). While the
// flow is still painting in, the pill renders dimmed and refuses clicks so
// the operator can't interrupt the typewriter.
const cyclerReady = computed(
  () =>
    !cycling.value &&
    (clock.phase.value === 'awaiting-resolutions' ||
      clock.phase.value === 'all-resolved' ||
      clock.phase.value === 'webhooks-firing' ||
      clock.phase.value === 'flow-complete')
)

function cycleExhibit(): void {
  if (!cyclerReady.value) return
  clearCycleTimers()

  const nextIndex = (exhibitIndex.value + 1) % exhibits.length

  if (clock.reduced.value) {
    // Reduced-motion path: swap synchronously, no fade. Reset state, then
    // bring the clock back to `awaiting-resolutions` (the reduced-motion
    // landing state per phaseClock.start()).
    drawerOpen.value = false
    resolutions.reset()
    provenance.clearAll()
    dynamicAudit.value = null
    clock.reset()
    exhibitIndex.value = nextIndex
    // Re-enter the reduced-motion landing state by calling start() again.
    // phaseClock.start() is idempotent only after the reset above flips
    // `started` back to false — verified in phaseClock.ts.
    clock.start()
    return
  }

  // Standard motion: fade out the old exhibit's surfaces, swap data, then
  // kick the typewriter back off. The fade itself is handled by the
  // `is-cycling` class on `.app-root` (CSS below). dur-2 (180ms) is the
  // fade window; dur-1 (120ms — actually the 100ms-budget the brief asked
  // for) is the gap between fade-end and typewriter restart.
  cycling.value = true

  // Step 1: close the drawer + clear hover so the connector overlay drops
  // its lines immediately. The drawer's own watch handles its slide-out.
  drawerOpen.value = false
  provenance.clearAll()

  // Step 2: at the end of the fade window, reset state + swap exhibit.
  const swapAt = window.setTimeout(() => {
    resolutions.reset()
    dynamicAudit.value = null
    clock.reset()
    exhibitIndex.value = nextIndex
  }, CYCLE_FADE_MS)
  cycleTimeouts.push(swapAt)

  // Step 3: small `--dur-1` gap, then drop the cycling flag and restart the
  // typewriter via clock.start(). 180 + 100 = 280ms total transition window.
  const restartAt = window.setTimeout(() => {
    cycling.value = false
    clock.start()
  }, CYCLE_RESTART_MS)
  cycleTimeouts.push(restartAt)
}

function buildAuditEntry(
  rows: DivergenceRow[],
  committed: Partial<Record<FieldKey, ResolutionRule>>
): AuditEntry {
  // Source the audit row's ULID + timestamp from the active exhibit's
  // `shipment.exception.reconciled` event. The audit row IS that event
  // materializing in the operator's view, so they should match in shape
  // and time. This also keeps screenshots reproducible (no wall clock).
  const reconciledEvent = eventsFor(currentExhibit.value).find(
    (e) => e.name === 'shipment.exception.reconciled'
  )
  const timestamp = reconciledEvent?.createdAt ?? new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')
  const eventId = reconciledEvent?.id ?? currentExhibit.value.ours.audit[0]?.eventId ?? '<unknown>'
  const subject = currentExhibit.value.ours.id
  const noteParts: string[] = []
  for (const row of rows) {
    const rule = committed[row.field]
    if (!rule) continue
    noteParts.push(formatNote(row, rule))
  }
  const note = noteParts.join(' · ')
  return {
    timestamp,
    actor: 'abdallah',
    action: 'reconciled',
    subject,
    note,
    eventId,
  }
}

function formatNote(row: DivergenceRow, rule: ResolutionRule): string {
  switch (row.field) {
    case 'box_id':
      if (rule === 'compound_key')
        return 'box_id resolved by compound-key match'
      if (rule === 'trust_ours') return 'box_id trust-ours'
      return 'box_id trust-amazon'
    case 'quantity': {
      const ours = parseInt(row.oursValue, 10)
      const theirs = parseInt(row.theirsValue, 10)
      const delta = Number.isFinite(theirs - ours) ? theirs - ours : 0
      const sign = delta >= 0 ? `+${delta}` : `${delta}`
      const trust = rule === 'trust_ours' ? 'trust-ours' : rule === 'trust_theirs' ? 'trust-amazon' : 'compound-key'
      return `qty ${sign} ${trust}`
    }
    case 'box_weight': {
      const oursKg = parseFloat(row.oursValue)
      const theirsKg = parseFloat(row.theirsValue)
      const delta = Math.abs(theirsKg - oursKg).toFixed(1)
      const trust = rule === 'trust_ours' ? 'trust-ours' : rule === 'trust_theirs' ? 'trust-amazon' : 'compound-key'
      return `weight Δ ${delta}kg ${trust}`
    }
  }
}

// Audit row entry: prefer dynamic over static -----------------------------
const audit = computed<AuditEntry | null>(() => {
  if (dynamicAudit.value) return dynamicAudit.value
  return currentExhibit.value.ours.audit[0] ?? null
})
const auditTyping = computed(
  () => clock.phase.value === 'all-resolved' && dynamicAudit.value !== null
)

// Hover routing -----------------------------------------------------------
function onHoverField(field: FieldKind | null, src: HoverSource): void {
  if (field === null) {
    // Source-scoped clear: only drop the active field if THIS source is
    // the one that set it. Two surfaces can hand off without a flicker.
    if (provenance.activeField.value !== null) {
      provenance.hoverOut(provenance.activeField.value, src)
    }
    return
  }
  provenance.hoverIn(field, src)
}
</script>

<template>
  <div class="app-root" :class="{ 'is-cycling': cycling }">
    <div class="canvas-warm" aria-hidden="true" />
    <div class="canvas-cool" aria-hidden="true" />
    <div class="canvas-divider" aria-hidden="true" />

    <header class="header-strip">
      <div class="header-id-slot" data-slot="shipment-id">
        <ShipmentHeader
          :exhibit="currentExhibit"
          :enabled="cyclerReady"
          @cycle="cycleExhibit"
        />
      </div>
      <button
        type="button"
        class="concept-pill"
        aria-label="About this concept demo"
        @click="aboutOpen = true"
      >&lt;concept /&gt;</button>
    </header>

    <main class="reconcile-area" role="main">
      <ConnectorOverlay
        :active-field="provenance.activeField.value"
        :source="provenance.source.value"
        :reduced="clock.reduced.value"
      />
      <section class="record-slot" data-slot="record-card" aria-label="Our prep record">
        <LeftRecordCard
          :exhibit="currentExhibit"
          :active-field="provenance.activeField.value"
          @hover-field="onHoverField"
        />
      </section>
      <section class="diff-slot" data-slot="diff-column" aria-label="Divergences">
        <DiffColumn
          :exhibit="currentExhibit"
          :phase="clock.phase.value"
          :reduced="clock.reduced.value"
          :committed="resolutions.committed.value"
          :open-panel="resolutions.openPanel.value"
          :active-field="provenance.activeField.value"
          @open-panel="(f) => resolutions.open(f)"
          @close-panel="resolutions.close()"
          @commit="onCommit"
          @hover-field="onHoverField"
          @diffs-arrived="onDiffsArrived"
        />
      </section>
      <section class="payload-slot" data-slot="amazon-payload" aria-label="Amazon listInboundPlanBoxes payload">
        <RightAmazonPayloadCard
          :exhibit="currentExhibit"
          :phase="clock.phase.value"
          :reduced="clock.reduced.value"
          :active-field="provenance.activeField.value"
          @header-typed="onHeaderTyped"
          @body-typed="onBodyTyped"
          @hover-field="onHoverField"
        />
      </section>
    </main>

    <footer
      class="audit-strip"
      :class="{ 'is-clickable': auditClickable }"
      :role="auditClickable ? 'button' : undefined"
      :tabindex="auditClickable ? 0 : -1"
      :aria-label="auditClickable ? 'Re-open webhook log' : undefined"
      @click="onAuditClick"
      @keydown.enter.prevent="onAuditClick"
      @keydown.space.prevent="onAuditClick"
    >
      <AuditRow
        :entry="audit"
        :typing="auditTyping"
        :reduced="clock.reduced.value"
      />
      <span v-if="auditClickable" class="audit-hint" aria-hidden="true">click to view webhook log</span>
    </footer>

    <WebhookDrawer
      :events="webhookEvents"
      :open="drawerOpen"
      :reduced="clock.reduced.value"
      @close="onDrawerClose"
      @streamed="onDrawerStreamed"
    />

    <AboutDialog :open="aboutOpen" @close="aboutOpen = false" />
  </div>
</template>

<style scoped>
.app-root {
  position: relative;
  display: grid;
  grid-template-rows: var(--header-strip-h) 1fr var(--audit-row-h);
  grid-template-columns: minmax(0, 1fr);
  min-height: 100vh;
  width: 100%;
  color: var(--t2);
  overflow-x: hidden;
}

.canvas-warm,
.canvas-cool,
.canvas-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
}
.canvas-warm {
  left: 0;
  width: 50%;
  background: var(--canvas-warm);
}
.canvas-cool {
  right: 0;
  width: 50%;
  background: var(--canvas-cool);
}
.canvas-divider {
  left: 50%;
  width: 1px;
  margin-left: -0.5px;
  background: var(--hairline);
  box-shadow:
    1px 0 0 0 rgba(255, 255, 255, 0.02),
    -1px 0 0 0 rgba(0, 0, 0, 0.40);
}

.header-strip {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-strip-h);
  padding: 0 16px;
}
.header-id-slot {
  flex: 1;
  display: flex;
  align-items: center;
  min-height: 24px;
  margin-right: 16px;
}

.concept-pill {
  position: relative;
  /* Header-strip itself is z-index 30 (above the drawer at 25); the
     explicit z-index here is belt-and-suspenders so the pill is always
     clickable for the disclaimer regardless of stacking-context drift. */
  z-index: 31;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.005em;
  color: var(--t2);
  background: rgba(22, 166, 121, 0.10);
  border: 1px solid rgba(22, 166, 121, 0.32);
  padding: 4px 10px;
  border-radius: 4px;
  cursor: pointer;
  user-select: none;
  transition: background var(--dur-1) var(--ease-in), border-color var(--dur-1) var(--ease-in);
}
.concept-pill:hover {
  background: rgba(22, 166, 121, 0.16);
  border-color: rgba(22, 166, 121, 0.50);
}
.concept-pill:focus-visible {
  outline: var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

.reconcile-area {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 34fr 32fr 34fr;
  align-items: stretch;
  min-height: 0;
  min-width: 0;
}
.record-slot,
.diff-slot,
.payload-slot {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  min-width: 0;
  /* Above the connector overlay so hover events work, but cards do not
     paint over connectors — they sit on the same z-stack and the lines
     are visible because the SVG host fills the area. */
  z-index: 2;
  position: relative;
  transition: opacity var(--dur-2) var(--ease-out);
}

/* Phase 6 cycler: fade old exhibit out before the swap. The audit row
   fades alongside so the receipt clears when the drawer slides away. */
.app-root.is-cycling .record-slot,
.app-root.is-cycling .diff-slot,
.app-root.is-cycling .payload-slot,
.app-root.is-cycling .audit-strip {
  opacity: 0;
  pointer-events: none;
}
.audit-strip {
  transition: background-color var(--dur-1) var(--ease-in),
    opacity var(--dur-2) var(--ease-out);
}

@media (prefers-reduced-motion: reduce) {
  .record-slot,
  .diff-slot,
  .payload-slot,
  .audit-strip {
    transition: none;
  }
}

@media (max-width: 1280px) {
  .reconcile-area {
    grid-template-columns: 32fr 36fr 32fr;
  }
}

@media (max-width: 900px) {
  .canvas-warm {
    left: 0;
    top: 0;
    width: 100%;
    height: 50%;
    bottom: auto;
  }
  .canvas-cool {
    right: 0;
    bottom: 0;
    top: auto;
    width: 100%;
    height: 50%;
  }
  .canvas-divider {
    left: 0;
    top: 50%;
    width: 100%;
    height: 1px;
    margin-left: 0;
    margin-top: -0.5px;
    box-shadow:
      0 1px 0 0 rgba(255, 255, 255, 0.02),
      0 -1px 0 0 rgba(0, 0, 0, 0.40);
  }
  .reconcile-area {
    grid-template-columns: 1fr;
    grid-auto-rows: minmax(0, 1fr);
  }
}

.audit-strip {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  height: var(--audit-row-h);
}
.audit-strip.is-clickable {
  cursor: pointer;
}
.audit-strip.is-clickable:hover {
  background-color: rgba(255, 255, 255, 0.025);
}
.audit-strip.is-clickable:focus-visible {
  outline: var(--focus-ring);
  outline-offset: -2px;
}
.audit-hint {
  margin-left: auto;
  margin-right: 16px;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
  letter-spacing: 0.005em;
  color: var(--t3);
  white-space: nowrap;
  user-select: none;
  pointer-events: none;
}
</style>

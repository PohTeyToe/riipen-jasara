<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import type { WebhookEvent } from '@/data/webhookEvents'

/**
 * WebhookDrawer — bottom-anchored drawer (Wow #4).
 *
 * Phase 5 ships the visual surface + the streaming animation that fires
 * after the audit row writes (DESIGN.md §5.5, §6.6). Layout is split:
 *
 *   left rail (~220px)  list of three events as a stacked timeline
 *   right pane          headers + body + footer for the selected event
 *
 * Streaming cadence (DESIGN.md §5.2 + Phase 5 brief):
 *   t = 0      first event row materializes; right pane shows it
 *   t ~ 240    second event row materializes
 *   t ~ 540    third event row materializes
 *
 * Each row materializes via a 240ms `dur-3` opacity + 4px translateY-up
 * combo; the row's signature header value gets a single 320ms amber pulse
 * when the right-pane first renders it. Reduced motion: drawer mounts
 * fully populated, no row-by-row stream, no signature pulse.
 *
 * The right pane auto-switches to the newest event UNLESS the user has
 * manually selected a different event. Manual selection is sticky for the
 * remainder of the session.
 */

interface Props {
  /** All three events for the current exhibit (already shaped). */
  events: WebhookEvent[]
  /** True once the audit row has written and the drawer should open. */
  open: boolean
  /** Skip animations (reduced-motion). */
  reduced: boolean
}
interface Emits {
  (e: 'close'): void
  (e: 'streamed'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// Streaming cadence — staggered arrivals after the drawer mounts open.
// First event: t = 0 (immediately). Second: t = 240 (one dur-3 later).
// Third: t = 540 (300ms after #2). Total streaming window ~600ms.
const FIRST_FIRE_MS = 0
const SECOND_FIRE_MS = 240
const THIRD_FIRE_MS = 540
// Signature pulse duration matches --dur-4 (DESIGN.md §5). Sequencing-
// not-theatre per Phase 4.5 / Flag 4 precedent: named so the next agent
// doesn't re-litigate.
const SIGNATURE_PULSE_MS = 320
// One frame at 60fps; forces class-swap animation reset between pulses.
const PULSE_RESTART_GAP_MS = 16

/** How many of the three events have streamed in. */
const firedCount = ref<number>(0)
/** Index of the event the right pane is showing. */
const selectedIdx = ref<number>(0)
/** True once the user has manually clicked a row in the left rail. */
const manualSelection = ref<boolean>(false)
/** Lines in the right pane that should briefly pulse amber (signature header). */
const signaturePulse = ref<boolean>(false)

const timeouts: number[] = []

function clearTimers(): void {
  while (timeouts.length) {
    const t = timeouts.pop()
    if (t !== undefined) window.clearTimeout(t)
  }
}

function fireEvent(idx: number): void {
  firedCount.value = Math.max(firedCount.value, idx + 1)
  // Pin-first: the right pane stays on event 0 throughout the stream.
  // Standard motion now matches the reduced-motion default. The signature
  // pulse fires only when the right pane actually shows this index, which
  // for the initial firing is true exactly once (idx === 0).
  if (selectedIdx.value === idx) {
    triggerSignaturePulse()
  }
}

function triggerSignaturePulse(): void {
  if (props.reduced) return
  signaturePulse.value = false
  // Force a microtask gap so the class swap actually re-runs the animation.
  window.setTimeout(() => {
    signaturePulse.value = true
    const t = window.setTimeout(() => {
      signaturePulse.value = false
    }, SIGNATURE_PULSE_MS)
    timeouts.push(t)
  }, PULSE_RESTART_GAP_MS)
}

watch(
  () => [props.open, props.events] as const,
  ([open]) => {
    clearTimers()
    if (!open) {
      firedCount.value = 0
      manualSelection.value = false
      selectedIdx.value = 0
      signaturePulse.value = false
      return
    }
    if (props.reduced) {
      // Reduced motion: drawer mounts fully populated, signature does not pulse.
      firedCount.value = props.events.length
      selectedIdx.value = 0
      manualSelection.value = false
      signaturePulse.value = false
      emit('streamed')
      return
    }
    // Standard motion: stream events in over ~600ms.
    firedCount.value = 0
    selectedIdx.value = 0
    manualSelection.value = false
    timeouts.push(
      window.setTimeout(() => fireEvent(0), FIRST_FIRE_MS)
    )
    timeouts.push(
      window.setTimeout(() => fireEvent(1), SECOND_FIRE_MS)
    )
    timeouts.push(
      window.setTimeout(() => {
        fireEvent(2)
        emit('streamed')
      }, THIRD_FIRE_MS)
    )
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  clearTimers()
})

const selected = computed<WebhookEvent | null>(
  () => props.events[selectedIdx.value] ?? null
)

function onSelect(idx: number): void {
  if (idx >= firedCount.value) return // not yet fired
  manualSelection.value = true
  if (selectedIdx.value !== idx) {
    selectedIdx.value = idx
    triggerSignaturePulse()
  }
}

function onClose(): void {
  emit('close')
}

// JSON pretty-printing -----------------------------------------------------
//
// Keep this dependency-free; bringing in `prismjs` or similar would bloat
// the bundle for a 3-event surface. Output is a flat array of segments per
// line, with a kind-class so the template can colourise.

interface JsonSeg {
  kind: 'key' | 'string' | 'number' | 'null' | 'boolean' | 'punct'
  text: string
}
interface JsonLine {
  indent: number
  segs: JsonSeg[]
}

function prettyJson(value: unknown, indent = 0): JsonLine[] {
  const out: JsonLine[] = []
  emitValue(out, value, indent, false)
  return out
}

function emitValue(
  out: JsonLine[],
  value: unknown,
  indent: number,
  trailingComma: boolean
): void {
  const tail: JsonSeg[] = trailingComma
    ? [{ kind: 'punct', text: ',' }]
    : []

  if (value === null) {
    out.push({
      indent,
      segs: [{ kind: 'null', text: 'null' }, ...tail],
    })
    return
  }
  if (typeof value === 'string') {
    out.push({
      indent,
      segs: [{ kind: 'string', text: `"${escapeStr(value)}"` }, ...tail],
    })
    return
  }
  if (typeof value === 'number') {
    out.push({
      indent,
      segs: [{ kind: 'number', text: String(value) }, ...tail],
    })
    return
  }
  if (typeof value === 'boolean') {
    out.push({
      indent,
      segs: [{ kind: 'boolean', text: String(value) }, ...tail],
    })
    return
  }
  if (Array.isArray(value)) {
    if (value.length === 0) {
      out.push({
        indent,
        segs: [{ kind: 'punct', text: '[]' }, ...tail],
      })
      return
    }
    out.push({ indent, segs: [{ kind: 'punct', text: '[' }] })
    value.forEach((item, i) => {
      emitValue(out, item, indent + 1, i < value.length - 1)
    })
    out.push({
      indent,
      segs: [{ kind: 'punct', text: ']' }, ...tail],
    })
    return
  }
  // object
  const obj = value as Record<string, unknown>
  const entries = Object.entries(obj)
  if (entries.length === 0) {
    out.push({
      indent,
      segs: [{ kind: 'punct', text: '{}' }, ...tail],
    })
    return
  }
  out.push({ indent, segs: [{ kind: 'punct', text: '{' }] })
  entries.forEach(([k, v], i) => {
    const last = i === entries.length - 1
    emitKeyValue(out, k, v, indent + 1, !last)
  })
  out.push({
    indent,
    segs: [{ kind: 'punct', text: '}' }, ...tail],
  })
}

function emitKeyValue(
  out: JsonLine[],
  key: string,
  value: unknown,
  indent: number,
  trailingComma: boolean
): void {
  const tail: JsonSeg[] = trailingComma
    ? [{ kind: 'punct', text: ',' }]
    : []

  if (value === null) {
    out.push({
      indent,
      segs: [
        { kind: 'key', text: `"${key}"` },
        { kind: 'punct', text: ': ' },
        { kind: 'null', text: 'null' },
        ...tail,
      ],
    })
    return
  }
  if (typeof value === 'string') {
    out.push({
      indent,
      segs: [
        { kind: 'key', text: `"${key}"` },
        { kind: 'punct', text: ': ' },
        { kind: 'string', text: `"${escapeStr(value)}"` },
        ...tail,
      ],
    })
    return
  }
  if (typeof value === 'number') {
    out.push({
      indent,
      segs: [
        { kind: 'key', text: `"${key}"` },
        { kind: 'punct', text: ': ' },
        { kind: 'number', text: String(value) },
        ...tail,
      ],
    })
    return
  }
  if (typeof value === 'boolean') {
    out.push({
      indent,
      segs: [
        { kind: 'key', text: `"${key}"` },
        { kind: 'punct', text: ': ' },
        { kind: 'boolean', text: String(value) },
        ...tail,
      ],
    })
    return
  }
  if (Array.isArray(value)) {
    if (value.length === 0) {
      out.push({
        indent,
        segs: [
          { kind: 'key', text: `"${key}"` },
          { kind: 'punct', text: ': []' },
          ...tail,
        ],
      })
      return
    }
    out.push({
      indent,
      segs: [
        { kind: 'key', text: `"${key}"` },
        { kind: 'punct', text: ': [' },
      ],
    })
    value.forEach((item, i) => {
      emitValue(out, item, indent + 1, i < value.length - 1)
    })
    out.push({
      indent,
      segs: [{ kind: 'punct', text: ']' }, ...tail],
    })
    return
  }
  // nested object
  const obj = value as Record<string, unknown>
  const entries = Object.entries(obj)
  if (entries.length === 0) {
    out.push({
      indent,
      segs: [
        { kind: 'key', text: `"${key}"` },
        { kind: 'punct', text: ': {}' },
        ...tail,
      ],
    })
    return
  }
  out.push({
    indent,
    segs: [
      { kind: 'key', text: `"${key}"` },
      { kind: 'punct', text: ': {' },
    ],
  })
  entries.forEach(([nk, nv], j) => {
    const nlast = j === entries.length - 1
    emitKeyValue(out, nk, nv, indent + 1, !nlast)
  })
  out.push({
    indent,
    segs: [{ kind: 'punct', text: '}' }, ...tail],
  })
}

function escapeStr(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}

const bodyLines = computed<JsonLine[]>(() =>
  selected.value ? prettyJson(selected.value.body) : []
)

function indentSpaces(n: number): string {
  return '  '.repeat(n)
}

function statusChip(status: number): string {
  return String(status)
}

function retryChip(retryCount: number): string {
  return `r${retryCount}`
}

/**
 * Footer attempt label. On a clean 200 with zero retries, render
 * `attempt 1/9` (one successful attempt out of 1+8 retries-permitted).
 * After any retry, render `retry N/8` so the operator sees the budget
 * spent. Phase 5.5 critique: `retry 0/8` next to a 200 OK reads as
 * "this almost failed" — it didn't.
 */
function attemptLabel(d: WebhookEvent['delivery']): string {
  if (d.retryCount === 0 && d.status === 200 && d.statusText === 'OK') {
    return `attempt 1/${d.retryMax + 1}`
  }
  return `retry ${d.retryCount}/${d.retryMax}`
}

/**
 * Truncate the signature value for the header list. Format:
 * `t=<unix>,v1=<first8>…<last8>`. Full value lives in the `title=`
 * attribute of the rendered span (browser-native hover-to-reveal,
 * which is allowed per the no-tooltip rule — `title=` is browser
 * chrome, not a designed tooltip).
 */
function truncateSignature(value: string): string {
  // Match `t=<digits>,v1=<hex>` and shorten the v1 portion only.
  const m = /^(t=\d+,v1=)([0-9a-fA-F]+)$/.exec(value)
  if (!m) return value
  const prefix = m[1]
  const hex = m[2]
  if (hex.length <= 18) return value // already short, no point shrinking
  return `${prefix}${hex.slice(0, 8)}…${hex.slice(-8)}`
}
</script>

<template>
  <Transition name="drawer-slide">
    <aside
      v-if="open"
      class="webhook-drawer"
      :class="{ 'is-reduced': reduced }"
      role="dialog"
      aria-label="Webhook delivery log"
    >
      <header class="drawer-header">
        <p class="drawer-title">WEBHOOK LOG</p>
        <p class="drawer-tally">
          <span class="tally-num">{{ events.length }}</span>
          <span class="tally-word">events</span>
        </p>
        <button
          type="button"
          class="drawer-close"
          aria-label="Close webhook log"
          @click="onClose"
        >×</button>
      </header>

      <div class="drawer-body">
        <nav class="event-rail" aria-label="Webhook events">
          <ul
            class="event-list"
            role="log"
            aria-live="polite"
            aria-label="Streaming webhook events"
          >
            <li
              v-for="(evt, idx) in events"
              :key="evt.id"
              class="event-row"
              :class="{
                'is-fired': idx < firedCount,
                'is-active': idx === selectedIdx && idx < firedCount,
              }"
              :tabindex="idx < firedCount ? 0 : -1"
              :aria-current="idx === selectedIdx && idx < firedCount ? 'true' : 'false'"
              @click="onSelect(idx)"
              @keydown.enter.prevent="onSelect(idx)"
              @keydown.space.prevent="onSelect(idx)"
            >
              <span class="event-name">{{ evt.shortName }}</span>
              <span class="event-chips">
                <span class="chip-status">{{ statusChip(evt.delivery.status) }}</span>
                <span class="chip-retry">{{ retryChip(evt.delivery.retryCount) }}</span>
              </span>
            </li>
          </ul>
        </nav>

        <section
          v-if="selected"
          class="event-detail"
          :data-event="selected.name"
          aria-label="Webhook event detail"
        >
          <header class="detail-header">
            <p class="detail-event">{{ selected.name }}</p>
            <p class="detail-delivery">{{ selected.deliveryId }}</p>
          </header>

          <div class="detail-divider" aria-hidden="true" />

          <section class="detail-section">
            <p class="section-label">HEADERS</p>
            <ul class="header-list">
              <li
                v-for="hdr in selected.headers"
                :key="hdr.name"
                class="header-line"
                :class="{
                  'is-signature': hdr.name === 'X-PrepBusiness-Signature',
                  'is-pulsing': hdr.name === 'X-PrepBusiness-Signature' && signaturePulse,
                }"
              >
                <span class="header-name">{{ hdr.name }}</span><span class="header-colon">:</span>
                <span
                  class="header-value"
                  :title="hdr.name === 'X-PrepBusiness-Signature' ? hdr.value : undefined"
                >{{
                  hdr.name === 'X-PrepBusiness-Signature'
                    ? truncateSignature(hdr.value)
                    : hdr.value
                }}</span>
              </li>
            </ul>
          </section>

          <div class="detail-divider" aria-hidden="true" />

          <section class="detail-section">
            <p class="section-label">BODY</p>
            <pre class="body-block" aria-label="Signed webhook payload"><div
              v-for="(line, i) in bodyLines"
              :key="i"
              class="body-line"
            ><span
              v-if="line.indent > 0"
              class="body-indent"
              aria-hidden="true"
            >{{ indentSpaces(line.indent) }}</span><span
              v-for="(seg, j) in line.segs"
              :key="j"
              :class="['tok', `tok-${seg.kind}`]"
            >{{ seg.text }}</span></div></pre>
          </section>

          <div class="detail-divider" aria-hidden="true" />

          <footer class="detail-footer" aria-label="Delivery state">
            <span class="footer-pair">
              <span class="footer-val">{{ attemptLabel(selected.delivery) }}</span>
            </span>
            <span class="footer-dot">·</span>
            <span class="footer-pair">
              <span class="footer-val footer-val-status">{{ selected.delivery.status }} {{ selected.delivery.statusText }}</span>
            </span>
            <span class="footer-dot">·</span>
            <span class="footer-pair">
              <span class="footer-val">{{ selected.delivery.latencyMs }}ms</span>
            </span>
            <span class="footer-dot">·</span>
            <span class="footer-pair">
              <span class="footer-key">ack</span>
              <span class="footer-val">{{ selected.delivery.ackTimestamp }}</span>
            </span>
          </footer>
        </section>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.webhook-drawer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: var(--drawer-h);
  z-index: 25;
  background: var(--cool-card-bg);
  /* warm-graphite-tinted top seam: reads as a sibling of the reconcile area */
  border-top: 1px solid var(--warm-card-border);
  box-shadow:
    0 -1px 0 0 rgba(255, 255, 255, 0.02),
    0 -8px 24px -16px rgba(0, 0, 0, 0.40);
  display: grid;
  grid-template-rows: 36px 1fr;
}

.drawer-header {
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 16px;
  border-bottom: 1px solid var(--cool-inset-divider);
  font-family: var(--font-mono);
}
.drawer-title {
  margin: 0;
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--t3);
  text-transform: uppercase;
}
.drawer-tally {
  margin: 0 0 0 12px;
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}
.tally-num {
  color: var(--t1);
}
.tally-word {
  color: var(--t3);
  letter-spacing: 0.005em;
}
.drawer-close {
  margin-left: auto;
  width: 24px;
  height: 24px;
  padding: 0;
  font-family: var(--font-mono);
  font-size: 16px;
  line-height: 1;
  color: var(--t3);
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  transition: background var(--dur-1) var(--ease-in),
    color var(--dur-1) var(--ease-in),
    border-color var(--dur-1) var(--ease-in);
}
.drawer-close:hover {
  background: rgba(255, 255, 255, 0.04);
  color: var(--t1);
  border-color: var(--cool-card-border-hover);
}
.drawer-close:focus-visible {
  outline: var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

.drawer-body {
  display: grid;
  grid-template-columns: 224px 1fr;
  min-height: 0;
}

/* Left rail ------------------------------------------------------------- */
.event-rail {
  border-right: 1px solid var(--cool-inset-divider);
  overflow-y: auto;
  padding: 8px 0;
}
.event-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.event-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
  color: var(--t3);
  cursor: default;
  border-left: 1px solid transparent;
  /* materialization: hidden until is-fired flips it on */
  opacity: 0;
  transform: translateY(4px);
  transition: opacity var(--dur-3) var(--ease-in),
    transform var(--dur-3) var(--ease-in),
    background var(--dur-1) var(--ease-in),
    border-color var(--dur-1) var(--ease-in),
    color var(--dur-1) var(--ease-in);
}
.event-row.is-fired {
  opacity: 1;
  transform: translateY(0);
  cursor: pointer;
  color: var(--t2);
}
.event-row.is-fired:hover {
  background: rgba(255, 255, 255, 0.03);
}
.event-row.is-active {
  background: rgba(22, 166, 121, 0.06);
  border-left-color: var(--accent-teal);
  color: var(--t1);
}
.event-row:focus-visible {
  outline: var(--focus-ring);
  outline-offset: -2px;
  border-radius: 2px;
}
.event-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 500;
}
.event-chips {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.chip-status,
.chip-retry {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.04em;
  padding: 1px 5px;
  border-radius: 3px;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}
.chip-status {
  color: var(--accent-teal-soft);
  background: rgba(22, 166, 121, 0.10);
  border: 1px solid rgba(22, 166, 121, 0.32);
}
.chip-retry {
  color: var(--t3);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--cool-card-border-hover);
}

/* Right pane ------------------------------------------------------------ */
.event-detail {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: var(--font-mono);
}
.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 16px;
  font-family: var(--font-mono);
}
.detail-event {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  color: var(--t1);
}
.detail-delivery {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--t3);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}
.detail-divider {
  height: 1px;
  background: var(--cool-inset-divider);
}

.detail-section {
  padding: 8px 16px 10px 16px;
  overflow: hidden;
  min-height: 0;
}
.section-label {
  margin: 0 0 4px 0;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--t3);
  text-transform: uppercase;
}

/* Headers list ---------------------------------------------------------- */
.header-list {
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
  white-space: pre;
}
.header-line {
  display: block;
  white-space: pre;
  overflow: hidden;
  text-overflow: ellipsis;
  border-left: 2px solid transparent;
  padding-left: 0;
  transition: background-color var(--dur-3) var(--ease-out);
}
.header-line.is-pulsing {
  background-color: rgba(217, 144, 33, 0.18);
}
.header-name {
  color: var(--t2);
}
.header-colon {
  color: var(--t3);
  margin-right: 6px;
}
.header-value {
  color: var(--t3);
}
.header-line.is-signature .header-value {
  color: var(--t2);
}

/* Body block (JSON) ----------------------------------------------------- */
.body-block {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 18px;
  color: var(--t2);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
  white-space: pre;
  overflow: auto;
  /* Match the available height inside the drawer detail section, minus the
     headers + footer slots above + below. The drawer is 240px; we reserve
     ~120px for headers + footer + paddings; remaining ~80px is the JSON
     scroll surface. */
  max-height: 88px;
}
.body-line {
  display: block;
  height: 18px;
  white-space: pre;
}
.body-indent {
  color: transparent;
  user-select: none;
}
.tok-key {
  color: var(--accent-teal);
}
.tok-string {
  color: var(--t2);
}
.tok-number {
  color: var(--t1);
}
.tok-null {
  color: var(--null-indicator);
  font-weight: 500;
}
.tok-boolean {
  color: var(--t2);
}
.tok-punct {
  color: var(--t3);
}

/* Footer strip ---------------------------------------------------------- */
.detail-footer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0 8px;
  padding: 8px 16px 10px 16px;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
  letter-spacing: 0.005em;
  color: var(--t3);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}
.footer-pair {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.footer-key {
  color: var(--t3);
}
.footer-val {
  color: var(--t2);
}
.footer-val-status {
  color: var(--accent-teal-soft);
}
.footer-dot {
  color: var(--t3);
  margin: 0 4px;
}

/* Slide-up transition (open/close) ------------------------------------- */
.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition: transform var(--dur-4) var(--ease-in),
    opacity var(--dur-4) var(--ease-in);
}
.drawer-slide-enter-from,
.drawer-slide-leave-to {
  transform: translateY(100%);
  opacity: 0.7;
}
.drawer-slide-enter-to,
.drawer-slide-leave-from {
  transform: translateY(0);
  opacity: 1;
}

/* Reduced motion: drawer mounts open instantly, no slide, no pulse ------ */
@media (prefers-reduced-motion: reduce) {
  .drawer-slide-enter-active,
  .drawer-slide-leave-active {
    transition: none;
  }
  .drawer-slide-enter-from,
  .drawer-slide-leave-to {
    transform: translateY(0);
    opacity: 1;
  }
  .event-row {
    transition: none;
    transform: none;
  }
  .event-row:not(.is-fired) {
    opacity: 1;
    transform: translateY(0);
  }
  .header-line.is-pulsing {
    background-color: transparent;
  }
}
</style>

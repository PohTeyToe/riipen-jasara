<script setup lang="ts">
import { computed, watch, ref, onBeforeUnmount } from 'vue'
import type {
  AmazonInboundPlanResponse,
  Exhibit,
  DivergenceField,
} from '@/types'
import { runTypewriter, type TypewriterControl } from '@/composables/typewriter'
import type { Phase } from '@/composables/phaseClock'
import type { FieldKind, HoverSource } from '@/composables/provenance'

/**
 * RightAmazonPayloadCard — the cool-canvas surface holding Amazon's
 * `listInboundPlanBoxes` response as raw JSON.
 *
 * Layout per DESIGN.md §6.3 (right column, 34% at 1440). Card chrome per
 * §2.3 cool canvas surfaces. Header strip carries the SP-API path in
 * mono t2, a t6 micro-label "AMAZON SP-API" above it, and a "200 OK"
 * chip at right. Below the header: a single-line metadata strip with
 * `requestId`, `serverTime`, and `pagination.nextToken`, all mono t5.
 * `requestId` and `serverTime` are sourced from HTTP response headers
 * (`x-amzn-RequestId`, `Date`) — they live in `exhibit.theirsMeta`, not
 * the JSON body, mirroring real SP-API.
 *
 * Phase 4 wires the typewriter:
 *   - `phase === 'typing-header'`: header strip + meta-strip render in
 *     place (no per-char animation on meta values; they just appear with
 *     the strip). 400ms allotted; then App.vue advances to typing-body.
 *   - `phase === 'typing-body'`: JSON body lines stream in over
 *     BODY_BUDGET_MS (=1.0s); cadence is derived from totalChars/budget.
 *     Lines containing `box_id: null` and
 *     `external_container_identifier: PB-44021-A` flash amber once on
 *     completion.
 *   - Reduced motion: render full content statically; persistent amber
 *     left-border on the divergent JSON lines.
 */

interface Props {
  exhibit: Exhibit
  /** Current phase from App.vue's clock. */
  phase: Phase
  /** True if user has prefers-reduced-motion. */
  reduced: boolean
  /** Active provenance field, if any (drives line highlighting). */
  activeField: FieldKind | null
}
interface Emits {
  (e: 'header-typed'): void
  (e: 'body-typed'): void
  (e: 'hover-field', field: FieldKind | null, src: HoverSource): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// Motion timing constants. See DESIGN.md §5.3 for budget reasoning.
const HEADER_PHASE_MS = 400
const BODY_BUDGET_MS = 1000

const planId = computed(() => props.exhibit.ours.fbaPlanId)
const responseShortId = computed(() =>
  props.exhibit.theirsMeta.requestId.slice(0, 10)
)
const nextTokenLabel = computed(() =>
  props.exhibit.theirs.pagination.nextToken === null
    ? 'null'
    : props.exhibit.theirs.pagination.nextToken
)

interface JsonLine {
  text: string
  indent: number
  segments?: { kind: 'key' | 'string' | 'number' | 'null' | 'punct'; text: string }[]
  /** The provenance field this line maps to, if any. */
  field?: DivergenceField['kind']
  /** True if this line should flash amber when typing finishes. */
  highlight?: boolean
}

function payloadToLines(p: AmazonInboundPlanResponse): JsonLine[] {
  const out: JsonLine[] = []
  out.push({ text: '{', indent: 0, segments: [{ kind: 'punct', text: '{' }] })
  out.push({
    text: '"boxes": [',
    indent: 1,
    segments: [
      { kind: 'key', text: '"boxes"' },
      { kind: 'punct', text: ': [' },
    ],
  })

  p.boxes.forEach((box, boxIdx) => {
    const isLast = boxIdx === p.boxes.length - 1
    const isFirstBox = boxIdx === 0
    out.push({ text: '{', indent: 2, segments: [{ kind: 'punct', text: '{' }] })
    out.push({
      text: '"box_id": ',
      indent: 3,
      field: isFirstBox ? 'box_id' : undefined,
      highlight: isFirstBox && box.boxId === null,
      segments:
        box.boxId === null
          ? [
              { kind: 'key', text: '"box_id"' },
              { kind: 'punct', text: ': ' },
              { kind: 'null', text: 'null' },
              { kind: 'punct', text: ',' },
            ]
          : [
              { kind: 'key', text: '"box_id"' },
              { kind: 'punct', text: ': ' },
              { kind: 'string', text: `"${box.boxId}"` },
              { kind: 'punct', text: ',' },
            ],
    })
    out.push({
      text: '"external_container_identifier": ',
      indent: 3,
      field: isFirstBox ? 'box_id' : undefined,
      highlight: isFirstBox && box.externalContainerIdentifier !== null,
      segments:
        box.externalContainerIdentifier === null
          ? [
              { kind: 'key', text: '"external_container_identifier"' },
              { kind: 'punct', text: ': ' },
              { kind: 'null', text: 'null' },
              { kind: 'punct', text: ',' },
            ]
          : [
              { kind: 'key', text: '"external_container_identifier"' },
              { kind: 'punct', text: ': ' },
              { kind: 'string', text: `"${box.externalContainerIdentifier}"` },
              { kind: 'punct', text: ',' },
            ],
    })
    out.push({
      text: `"quantity": ${box.quantity},`,
      indent: 3,
      field: isFirstBox ? 'quantity' : undefined,
      segments: [
        { kind: 'key', text: '"quantity"' },
        { kind: 'punct', text: ': ' },
        { kind: 'number', text: String(box.quantity) },
        { kind: 'punct', text: ',' },
      ],
    })
    out.push({
      text: '"weight": {',
      indent: 3,
      field: isFirstBox ? 'box_weight' : undefined,
      segments: [
        { kind: 'key', text: '"weight"' },
        { kind: 'punct', text: ': {' },
      ],
    })
    out.push({
      text: `"value": ${box.weight.value},`,
      indent: 4,
      field: isFirstBox ? 'box_weight' : undefined,
      segments: [
        { kind: 'key', text: '"value"' },
        { kind: 'punct', text: ': ' },
        { kind: 'number', text: box.weight.value.toFixed(1) },
        { kind: 'punct', text: ',' },
      ],
    })
    out.push({
      text: `"unit": "${box.weight.unit}"`,
      indent: 4,
      field: isFirstBox ? 'box_weight' : undefined,
      segments: [
        { kind: 'key', text: '"unit"' },
        { kind: 'punct', text: ': ' },
        { kind: 'string', text: `"${box.weight.unit}"` },
      ],
    })
    out.push({ text: '},', indent: 3, segments: [{ kind: 'punct', text: '},' }] })
    out.push({
      text: '"items": [',
      indent: 3,
      segments: [
        { kind: 'key', text: '"items"' },
        { kind: 'punct', text: ': [' },
      ],
    })
    box.items.forEach((it, itemIdx) => {
      const itemLast = itemIdx === box.items.length - 1
      out.push({
        text: `{ "fnsku": "${it.fnsku}", "quantity": ${it.quantity} }${itemLast ? '' : ','}`,
        indent: 4,
        segments: [
          { kind: 'punct', text: '{ ' },
          { kind: 'key', text: '"fnsku"' },
          { kind: 'punct', text: ': ' },
          { kind: 'string', text: `"${it.fnsku}"` },
          { kind: 'punct', text: ', ' },
          { kind: 'key', text: '"quantity"' },
          { kind: 'punct', text: ': ' },
          { kind: 'number', text: String(it.quantity) },
          { kind: 'punct', text: itemLast ? ' }' : ' },' },
        ],
      })
    })
    out.push({ text: ']', indent: 3, segments: [{ kind: 'punct', text: ']' }] })
    out.push({
      text: isLast ? '}' : '},',
      indent: 2,
      segments: [{ kind: 'punct', text: isLast ? '}' : '},' }],
    })
  })

  out.push({ text: '],', indent: 1, segments: [{ kind: 'punct', text: '],' }] })
  out.push({
    text: '"pagination": { "next_token": ',
    indent: 1,
    segments: [
      { kind: 'key', text: '"pagination"' },
      { kind: 'punct', text: ': { ' },
      { kind: 'key', text: '"next_token"' },
      { kind: 'punct', text: ': ' },
      ...(p.pagination.nextToken === null
        ? [
            { kind: 'null' as const, text: 'null' },
            { kind: 'punct' as const, text: ' }' },
          ]
        : [
            { kind: 'string' as const, text: `"${p.pagination.nextToken}"` },
            { kind: 'punct' as const, text: ' }' },
          ]),
    ],
  })
  out.push({ text: '}', indent: 0, segments: [{ kind: 'punct', text: '}' }] })
  return out
}

const lines = computed(() => payloadToLines(props.exhibit.theirs))

/**
 * Per-line character count + cumulative offset. The typewriter uses
 * cumulative offsets to map a global "char cursor" to "which line and
 * how many chars within that line are visible."
 */
const lineMeta = computed(() => {
  const meta: { length: number; cumStart: number; cumEnd: number }[] = []
  let cum = 0
  for (const line of lines.value) {
    const length = lineLength(line)
    meta.push({ length, cumStart: cum, cumEnd: cum + length })
    cum += length + 1 // +1 for the implicit newline / inter-line tick
  }
  return meta
})

const totalChars = computed(() => {
  const last = lineMeta.value[lineMeta.value.length - 1]
  return last ? last.cumEnd : 0
})

function lineLength(line: JsonLine): number {
  if (!line.segments) return line.text.length
  return line.segments.reduce((acc, s) => acc + s.text.length, 0)
}

// Typing state -------------------------------------------------------------
//
// `cursor` is the global character index the typewriter has reached. In
// the static / fully-typed state, cursor === totalChars and every line
// renders in full. While typing, lines are sliced to `cursor - cumStart`.
const cursor = ref<number>(0)
/** Lines that have just landed and are flashing amber. Cleared on dur-3. */
const flashing = ref<Set<number>>(new Set())

let typewriterControl: TypewriterControl | null = null

function isFullyTyped(): boolean {
  return cursor.value >= totalChars.value
}

function lineVisibleSegments(
  line: JsonLine,
  lineIndex: number
): NonNullable<JsonLine['segments']> {
  // Static state (Phase 3 path / reduced motion / post-typewriter):
  // render every segment in full.
  if (props.reduced || props.phase === 'idle' || isFullyTyped()) {
    return line.segments ?? [{ kind: 'punct', text: line.text }]
  }
  // Header phase: nothing in the body has appeared yet.
  if (props.phase === 'typing-header') return []
  // Body phase: slice based on cursor.
  const m = lineMeta.value[lineIndex]
  if (!m) return []
  if (cursor.value < m.cumStart) return []
  const visibleChars = Math.min(m.length, cursor.value - m.cumStart)
  if (visibleChars >= m.length) {
    return line.segments ?? []
  }
  // Slice segment list
  const out: NonNullable<JsonLine['segments']> = []
  let remaining = visibleChars
  for (const seg of line.segments ?? []) {
    if (remaining <= 0) break
    if (seg.text.length <= remaining) {
      out.push(seg)
      remaining -= seg.text.length
    } else {
      out.push({ kind: seg.kind, text: seg.text.slice(0, remaining) })
      remaining = 0
    }
  }
  return out
}

function lineHasLanded(lineIndex: number): boolean {
  if (props.reduced || isFullyTyped()) return true
  const m = lineMeta.value[lineIndex]
  if (!m) return false
  return cursor.value >= m.cumEnd
}

function shouldShowCaret(lineIndex: number): boolean {
  if (props.reduced) return false
  if (props.phase !== 'typing-body') return false
  const m = lineMeta.value[lineIndex]
  if (!m) return false
  // Caret sits on the line currently being typed.
  return cursor.value >= m.cumStart && cursor.value < m.cumEnd
}

// Watch phase changes to drive the typewriter ------------------------------
watch(
  () => props.phase,
  (next) => {
    if (next === 'typing-header') {
      // Header phase: schedule advance after HEADER_PHASE_MS (DESIGN.md §5.3).
      // The header strip is already rendered in template; we just hold here.
      cursor.value = 0
      flashing.value = new Set()
      const timeoutId = window.setTimeout(() => {
        emit('header-typed')
      }, HEADER_PHASE_MS)
      registerCleanup(() => clearTimeout(timeoutId))
    } else if (next === 'typing-body') {
      startBodyTypewriter()
    } else if (next === 'idle') {
      cursor.value = 0
      flashing.value = new Set()
    } else if (
      next === 'diffs-arriving' ||
      next === 'awaiting-resolutions' ||
      next === 'all-resolved'
    ) {
      // Ensure cursor is at end so the static render path takes over.
      cursor.value = totalChars.value
    }
  },
  { immediate: true }
)

let cleanups: (() => void)[] = []
function registerCleanup(fn: () => void): void {
  cleanups.push(fn)
}
onBeforeUnmount(() => {
  cleanups.forEach((c) => c())
  cleanups = []
  typewriterControl?.stop()
})

function startBodyTypewriter(): void {
  cursor.value = 0
  if (props.reduced) {
    cursor.value = totalChars.value
    emit('body-typed')
    return
  }
  // Cadence: derive from BODY_BUDGET_MS budget. See DESIGN.md §5.3 for budget.
  // Cadence falls out as totalChars / (BODY_BUDGET_MS / 1000); the budget is
  // the spec, the cps is derived. Lines land sequentially; the per-line
  // rhythm reads as "fast machine type."
  const cadence = Math.max(1, Math.round(totalChars.value / (BODY_BUDGET_MS / 1000)))
  const handle = runTypewriter(totalChars.value, cadence, (count) => {
    // Detect lines that just finished crossing into "landed" so we can
    // flash them once.
    const prev = cursor.value
    cursor.value = count
    if (count > prev) {
      lineMeta.value.forEach((m, i) => {
        if (
          prev < m.cumEnd &&
          count >= m.cumEnd &&
          lines.value[i]?.highlight
        ) {
          triggerFlash(i)
        }
      })
    }
  })
  typewriterControl = handle.control
  handle.done.then(() => {
    typewriterControl = null
    emit('body-typed')
  })
}

function triggerFlash(lineIndex: number): void {
  flashing.value = new Set([...flashing.value, lineIndex])
  // Match DESIGN.md §5 dur-3 (240ms) for the highlight fade-out.
  window.setTimeout(() => {
    const next = new Set(flashing.value)
    next.delete(lineIndex)
    flashing.value = next
  }, 240)
}

// Provenance highlighting --------------------------------------------------
function lineActive(line: JsonLine): boolean {
  if (!props.activeField || !line.field) return false
  return line.field === props.activeField
}

function onLineEnter(line: JsonLine): void {
  if (!line.field) return
  emit('hover-field', line.field, 'theirs')
}
function onLineLeave(line: JsonLine): void {
  if (!line.field) return
  emit('hover-field', null, 'theirs')
}
</script>

<template>
  <article class="payload-card" :class="{ 'is-typing': phase === 'typing-body' }">
    <header class="card-header">
      <div class="header-left">
        <p class="micro-label">AMAZON SP-API</p>
        <h2 class="card-path">
          <span class="path-method">GET</span>
          <span class="path-uri">/inbound/v0/plans/{{ planId }}/boxes</span>
        </h2>
      </div>
      <span class="status-chip" aria-label="HTTP 200">200 OK</span>
    </header>

    <div class="card-divider" aria-hidden="true" />

    <div class="meta-strip">
      <span class="meta-pair">
        <span class="meta-key">requestId</span>
        <span class="meta-sep">:</span>
        <span class="meta-val">{{ responseShortId }}…</span>
      </span>
      <span class="meta-sep meta-dot">·</span>
      <span class="meta-pair">
        <span class="meta-key">serverTime</span>
        <span class="meta-sep">:</span>
        <span class="meta-val">{{ exhibit.theirsMeta.serverTime }}</span>
      </span>
      <span class="meta-sep meta-dot">·</span>
      <span class="meta-pair">
        <span class="meta-key">pagination.nextToken</span>
        <span class="meta-sep">:</span>
        <span class="meta-val">{{ nextTokenLabel }}</span>
      </span>
    </div>

    <div class="card-divider" aria-hidden="true" />

    <pre class="json-body" aria-label="listInboundPlanBoxes response body"><div
      v-for="(line, i) in lines"
      :key="i"
      class="json-line"
      :class="{
        'has-landed': lineHasLanded(i),
        'flash': flashing.has(i),
        'is-divergent': reduced && line.highlight,
        'is-active': lineActive(line),
      }"
      :data-line-index="i"
      :data-field="line.field || null"
      @mouseenter="onLineEnter(line)"
      @mouseleave="onLineLeave(line)"
    ><span
      v-if="line.indent > 0"
      class="json-indent"
      aria-hidden="true"
    >{{ '  '.repeat(line.indent) }}</span><template
      v-if="lineVisibleSegments(line, i).length > 0"
    ><span
      v-for="(seg, j) in lineVisibleSegments(line, i)"
      :key="j"
      :class="['tok', `tok-${seg.kind}`]"
    >{{ seg.text }}</span></template><span
      v-if="shouldShowCaret(i)"
      class="caret"
      aria-hidden="true"
    ></span></div></pre>
  </article>
</template>

<style scoped>
.payload-card {
  display: flex;
  flex-direction: column;
  margin: 16px;
  background: var(--cool-card-bg);
  border: 1px solid var(--cool-card-border);
  border-radius: 6px;
  transition: border-color var(--dur-1) var(--ease-in);
  min-width: 0;
}
.payload-card:hover {
  border-color: var(--cool-card-border-hover);
}

.card-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 12px 16px;
}
.header-left {
  min-width: 0;
}
.micro-label {
  margin: 0 0 4px 0;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--t3);
  text-transform: uppercase;
}
.card-path {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  color: var(--t1);
  letter-spacing: -0.005em;
  /* Allow the path to scroll horizontally within the header rather than
     ellipsizing the FBA Plan id at narrower viewports (Phase 7 P1 #2). */
  white-space: nowrap;
  overflow-x: auto;
}
.path-method {
  display: inline-block;
  margin-right: 8px;
  padding: 1px 6px;
  font-size: 11px;
  font-weight: 500;
  color: var(--t2);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--cool-card-border-hover);
  border-radius: 3px;
  vertical-align: 1px;
}
.path-uri {
  color: var(--t1);
}
.status-chip {
  flex-shrink: 0;
  padding: 2px 8px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.005em;
  color: var(--accent-teal-soft);
  background: rgba(22, 166, 121, 0.10);
  border: 1px solid rgba(22, 166, 121, 0.32);
  border-radius: 3px;
}

.card-divider {
  height: 1px;
  background: var(--cool-inset-divider);
}

.meta-strip {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0 8px;
  padding: 8px 16px;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
  letter-spacing: 0.005em;
  color: var(--t3);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}
.meta-pair {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.meta-key {
  color: var(--t3);
}
.meta-val {
  color: var(--t2);
}
.meta-sep {
  color: var(--t3);
}
.meta-dot {
  margin: 0 4px;
}

.json-body {
  margin: 0;
  padding: 12px 16px 16px 16px;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: var(--json-line-h);
  color: var(--t2);
  overflow-x: auto;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
  white-space: pre;
}
.json-line {
  display: block;
  height: var(--json-line-h);
  white-space: pre;
  /* Reserve a 2px left edge for divergent-line marker (reduced-motion). */
  border-left: 2px solid transparent;
  padding-left: 0;
  transition: background-color var(--dur-3) var(--ease-out);
}
.json-line.flash {
  background-color: rgba(217, 144, 33, 0.18);
}
.json-line.is-divergent {
  /* Reduced-motion fallback: a persistent amber underline on the
     divergent JSON lines so the user can still see what matters. */
  border-left-color: var(--diverge-amber);
}
.json-line.is-active {
  background-color: rgba(22, 166, 121, 0.10);
}
.json-indent {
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
.tok-punct {
  color: var(--t3);
}

/* Typewriter caret ------------------------------------------------------ */
.caret {
  display: inline-block;
  width: 1px;
  height: 14px;
  margin-left: 1px;
  background: var(--t2);
  vertical-align: -2px;
  animation: caret-blink 600ms steps(2, end) infinite;
}
@keyframes caret-blink {
  0%, 50% {
    opacity: 1;
  }
  51%, 100% {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .caret {
    display: none;
  }
}
</style>

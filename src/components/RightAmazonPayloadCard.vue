<script setup lang="ts">
import { computed } from 'vue'
import type { AmazonInboundPlanResponse, Exhibit } from '@/types'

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
 * Body is a syntax-minimal JSON dump. Each line is wrapped in
 * `<div class="json-line">` so Phase 4 can target lines individually for
 * the typewriter. Keys teal, string values mid-tier, numbers high-tier,
 * `null` rendered in `--null-indicator`. The boundary conversion from
 * SP-API snake_case to TS camelCase happens here at render time —
 * shared types stay camelCase per types/index.ts.
 *
 * Phase 3 is static. No motion beyond hover.
 */

interface Props {
  exhibit: Exhibit
}

const props = defineProps<Props>()

const planId = computed(() => props.exhibit.ours.fbaPlanId)
// `requestId` is sourced from the `x-amzn-RequestId` header (carried in
// `theirsMeta`), not from the JSON body. The body never holds it.
const responseShortId = computed(() =>
  props.exhibit.theirsMeta.requestId.slice(0, 8)
)
// nextToken summary for the meta-strip — replaces the previous `cache: MISS`
// line, which was a Cloudflare convention not an SP-API one.
const nextTokenLabel = computed(() =>
  props.exhibit.theirs.pagination.nextToken === null
    ? 'null'
    : props.exhibit.theirs.pagination.nextToken
)

interface JsonLine {
  /** The literal characters to render. */
  text: string
  /** Indent level for visual nesting; each level = 2 spaces of pad. */
  indent: number
  /** Per-segment colored tokens. If unset, the whole line is rendered as plain. */
  segments?: { kind: 'key' | 'string' | 'number' | 'null' | 'punct'; text: string }[]
}

/**
 * Convert the typed AmazonInboundPlanResponse into a flat list of lines.
 * Each line is a plain pretty-printed JSON line; segmenting (key/value
 * coloring) is done inline per line so Phase 4's typewriter can stream
 * them char-by-char.
 *
 * Snake_case is intentional here at the boundary — this is what the
 * SP-API wire format looks like. TS shared types remain camelCase.
 */
function payloadToLines(p: AmazonInboundPlanResponse): JsonLine[] {
  const out: JsonLine[] = []
  out.push({ text: '{', indent: 0, segments: [{ kind: 'punct', text: '{' }] })

  // boxes array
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
    out.push({ text: '{', indent: 2, segments: [{ kind: 'punct', text: '{' }] })

    // box_id (the divergent line in the default exhibit)
    out.push({
      text: '"box_id": ',
      indent: 3,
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

    // external_container_identifier
    out.push({
      text: '"external_container_identifier": ',
      indent: 3,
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

    // quantity
    out.push({
      text: `"quantity": ${box.quantity},`,
      indent: 3,
      segments: [
        { kind: 'key', text: '"quantity"' },
        { kind: 'punct', text: ': ' },
        { kind: 'number', text: String(box.quantity) },
        { kind: 'punct', text: ',' },
      ],
    })

    // weight
    out.push({
      text: '"weight": {',
      indent: 3,
      segments: [
        { kind: 'key', text: '"weight"' },
        { kind: 'punct', text: ': {' },
      ],
    })
    out.push({
      text: `"value": ${box.weight.value},`,
      indent: 4,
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
      segments: [
        { kind: 'key', text: '"unit"' },
        { kind: 'punct', text: ': ' },
        { kind: 'string', text: `"${box.weight.unit}"` },
      ],
    })
    out.push({ text: '},', indent: 3, segments: [{ kind: 'punct', text: '},' }] })

    // items array (compact rendering: one line per item)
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

  // pagination — the only remaining body key. Real SP-API returns
  // `requestId` and `serverTime` in HTTP headers (`x-amzn-RequestId`,
  // `Date`), NOT inside the body. Those are rendered by the meta-strip
  // above, sourced from `theirsMeta`. No trailing comma here because
  // pagination is now the last key in the body.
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
</script>

<template>
  <article class="payload-card">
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

    <!-- Meta-strip carries the response metadata sourced from the SP-API
         HTTP headers (x-amzn-RequestId, Date), NOT the response body. The
         JSON body itself never renders these. -->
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
        :data-line-index="i"
      ><span
          v-if="line.indent > 0"
          class="json-indent"
          aria-hidden="true"
        >{{ '  '.repeat(line.indent) }}</span><template
          v-if="line.segments"
        ><span
          v-for="(seg, j) in line.segments"
          :key="j"
          :class="['tok', `tok-${seg.kind}`]"
        >{{ seg.text }}</span></template><template v-else>{{ line.text }}</template></div></pre>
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

/* Header --------------------------------------------------------------- */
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
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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

/* Metadata strip ------------------------------------------------------- */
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

/* JSON body ------------------------------------------------------------ */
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
  /* Preserve whitespace; lines do not wrap (DESIGN.md §6.4 — wrapping JSON
     destroys the visual rhythm). Horizontal scroll instead. */
}
.json-line {
  display: block;
  height: var(--json-line-h);
  white-space: pre;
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
</style>

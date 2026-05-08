<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue'
import type { FieldKind, HoverSource } from '@/composables/provenance'

/**
 * ConnectorOverlay — wow #2.
 *
 * Renders 1-2 SVG bezier connectors between the active provenance field
 * on the left record card and/or right Amazon payload card and the
 * matching row in the center DiffColumn. The overlay covers the entire
 * `<main>` reconcile area; lines are 1px stroke `--accent-teal-soft`,
 * gentle S-curve, fade in over var(--dur-2).
 *
 * Reduced-motion: lines do not draw — instead the cards' own row/line
 * styling supplies an outline (handled in those components). The
 * overlay returns null under reduced motion.
 *
 * The overlay queries DOM positions via `data-field` attributes:
 *   - LeftRecordCard rows expose `[data-source-field="<kind>"]`
 *   - RightAmazonPayloadCard JSON lines expose `[data-field="<kind>"]`
 *   - DiffColumn rows expose `[data-field="<kind>"]`
 * Multiple matches are allowed — we draw to the first matching anchor.
 */

interface Props {
  activeField: FieldKind | null
  source: HoverSource | null
  reduced: boolean
}
const props = defineProps<Props>()

interface PathSpec {
  d: string
  key: string
}

const paths = ref<PathSpec[]>([])
const hostRef = ref<HTMLElement | null>(null)

let resizeObserver: ResizeObserver | null = null
let raf = 0

function recompute(): void {
  if (props.reduced || !props.activeField || !hostRef.value) {
    paths.value = []
    return
  }
  const host = hostRef.value
  const hostRect = host.getBoundingClientRect()
  const field = props.activeField
  const oursEl = document.querySelector<HTMLElement>(
    `[data-source-field="${field}"]`
  )
  const theirsEl = document.querySelector<HTMLElement>(
    `.json-line[data-field="${field}"]`
  )
  const diffEl = document.querySelector<HTMLElement>(
    `.diff-row[data-field="${field}"]`
  )
  if (!diffEl) {
    paths.value = []
    return
  }
  const diffRect = diffEl.getBoundingClientRect()
  const diffMid = {
    x: diffRect.left - hostRect.left + 4,
    y: diffRect.top - hostRect.top + diffRect.height / 2,
  }
  const diffMidRight = {
    x: diffRect.right - hostRect.left - 4,
    y: diffRect.top - hostRect.top + diffRect.height / 2,
  }

  const out: PathSpec[] = []
  if (oursEl) {
    const r = oursEl.getBoundingClientRect()
    const start = {
      x: r.right - hostRect.left - 6,
      y: r.top - hostRect.top + r.height / 2,
    }
    out.push({
      key: `ours-${field}`,
      d: bezier(start, diffMid),
    })
  }
  if (theirsEl) {
    const r = theirsEl.getBoundingClientRect()
    const start = {
      x: r.left - hostRect.left + 6,
      y: r.top - hostRect.top + r.height / 2,
    }
    out.push({
      key: `theirs-${field}`,
      d: bezier(diffMidRight, start),
    })
  }
  paths.value = out
}

function bezier(
  p0: { x: number; y: number },
  p1: { x: number; y: number }
): string {
  // Gentle S-curve — control points pull horizontally toward the mid x.
  const dx = p1.x - p0.x
  const c1 = { x: p0.x + dx * 0.5, y: p0.y }
  const c2 = { x: p0.x + dx * 0.5, y: p1.y }
  return `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`
}

function schedule(): void {
  if (raf) cancelAnimationFrame(raf)
  raf = requestAnimationFrame(recompute)
}

watch(
  () => [props.activeField, props.source, props.reduced] as const,
  () => schedule(),
  { immediate: false }
)

onMounted(() => {
  if (typeof ResizeObserver !== 'undefined' && hostRef.value) {
    resizeObserver = new ResizeObserver(() => schedule())
    resizeObserver.observe(hostRef.value)
  }
  window.addEventListener('resize', schedule)
  window.addEventListener('scroll', schedule, true)
  schedule()
})
onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  window.removeEventListener('resize', schedule)
  window.removeEventListener('scroll', schedule, true)
  if (raf) cancelAnimationFrame(raf)
})

const visible = computed(() => paths.value.length > 0 && !props.reduced)
</script>

<template>
  <div ref="hostRef" class="connector-host" aria-hidden="true">
    <svg
      v-if="visible"
      class="connector-svg"
      :class="{ 'is-visible': visible }"
      preserveAspectRatio="none"
    >
      <path
        v-for="p in paths"
        :key="p.key"
        :d="p.d"
        class="connector-path"
      />
    </svg>
  </div>
</template>

<style scoped>
.connector-host {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 5;
}
.connector-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity var(--dur-2) var(--ease-in);
}
.connector-svg.is-visible {
  opacity: 1;
}
.connector-path {
  fill: none;
  stroke: var(--accent-teal-soft);
  stroke-width: 1;
  stroke-linecap: round;
  stroke-dasharray: 2 3;
}
@media (prefers-reduced-motion: reduce) {
  .connector-svg,
  .connector-path {
    display: none;
  }
}
</style>

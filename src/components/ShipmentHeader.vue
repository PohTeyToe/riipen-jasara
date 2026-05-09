<script setup lang="ts">
import { computed } from 'vue'
import type { Exhibit } from '@/types'

/**
 * ShipmentHeader — the left-side content of the header strip.
 *
 * Mounts inside the existing `.header-id-slot` in App.vue. Renders the
 * shipment id (mono t2-ish), a divergence count chip, and a quiet
 * "Load another exception" mono pill on the far right of the slot.
 *
 * Phase 6 wires the cycler:
 *   - The pill is interactive only once the typewriter has finished and
 *     the page is in `awaiting-resolutions` or beyond. Until then it
 *     renders dimmed and refuses clicks.
 *   - When `box_id_null` is the active exhibit, a micro-label sits next
 *     to the shipment id calling out the central PR #100 case.
 *
 * The shipment id sits on the warm canvas (left half of the screen);
 * styled accordingly. No icons (DESIGN.md §7).
 */

interface Props {
  exhibit: Exhibit
  /** True when the cycler may advance. False during typewriter / cycling. */
  enabled: boolean
}
interface Emits {
  (e: 'cycle'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

/** True only on the box_id_null exhibit; drives the PR #100 micro-label. */
const isPrimary = computed(() => props.exhibit.id === 'box_id_null')

/** Plural-aware "box" / "boxes" label for the manifest count. */
const boxesLabel = computed(() =>
  props.exhibit.ours.manifest.length === 1 ? 'box' : 'boxes'
)
/** Plural-aware "divergence" / "divergences" label for the chip. */
const divergencesLabel = computed(() =>
  props.exhibit.divergences.length === 1 ? 'divergence' : 'divergences'
)

function onCyclerClick(): void {
  if (!props.enabled) return
  emit('cycle')
}
</script>

<template>
  <div class="ship-header">
    <span class="ship-id" :title="exhibit.ours.id">{{ exhibit.ours.id }}</span>

    <!--
      PR #100 micro-label. Information, not promotion. Renders only on
      the box_id_null exhibit; fades out via dur-2 when the cycler
      advances. t6 (10px) all-caps mono in --t3 so it reads like Keith's
      own debug-note shorthand, not a "FEATURED" badge.
    -->
    <Transition name="label-fade">
      <span v-if="isPrimary" class="primary-label" aria-label="Central exhibit: PR #100 box_id null + externalContainerIdentifier">
        <span class="primary-key">PR #100</span>
        <span class="primary-sep" aria-hidden="true">·</span>
        <span class="primary-body">box_id null + externalContainerIdentifier</span>
      </span>
    </Transition>

    <span class="ship-sep" aria-hidden="true">·</span>

    <span class="ship-meta">
      <span class="meta-num">{{ exhibit.ours.manifest.length }}</span>
      <span class="meta-unit">{{ boxesLabel }}</span>
    </span>

    <span class="ship-sep" aria-hidden="true">·</span>

    <span
      class="diverge-chip"
      aria-label="Field-level divergences in this shipment"
    >
      <span class="chip-num">{{ exhibit.divergences.length }}</span>
      <span class="chip-label">{{ divergencesLabel }}</span>
    </span>

    <button
      type="button"
      class="cycler-pill"
      :class="{ 'is-enabled': enabled }"
      :disabled="!enabled"
      :aria-disabled="!enabled"
      :tabindex="enabled ? 0 : -1"
      :title="enabled ? 'Cycle to the next preset exception' : 'Wait for the typewriter to land'"
      @click="onCyclerClick"
    >Load another exception</button>
  </div>
</template>

<style scoped>
.ship-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 18px;
  color: var(--t2);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}

.ship-id {
  color: var(--t1);
  font-weight: 500;
  letter-spacing: -0.005em;
  font-size: 13px;
}

.ship-sep {
  color: var(--t3);
}

.ship-meta {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  color: var(--t3);
}
.meta-num {
  color: var(--t2);
  font-weight: 500;
}
.meta-unit {
  color: var(--t3);
  font-size: 11px;
}

/* PR #100 micro-label — t6 (10px) all-caps mono. Tabular numerics on the
   number. Reads as "this is the central exhibit," not "featured!" */
.primary-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: 2px;
  padding: 1px 6px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--t3);
  text-transform: uppercase;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.012);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
  white-space: nowrap;
}
.primary-key {
  color: var(--t2);
}
.primary-sep {
  color: var(--t3);
  opacity: 0.7;
}
.primary-body {
  color: var(--t3);
}
.label-fade-enter-active,
.label-fade-leave-active {
  transition: opacity var(--dur-2) var(--ease-out);
}
.label-fade-enter-from,
.label-fade-leave-to {
  opacity: 0;
}

/* Divergence count chip — amber, restrained, never filled at >18% per
   DESIGN.md §3.1. Lives as an outline + leading mono digit. */
.diverge-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.005em;
  color: var(--diverge-amber-soft);
  background: rgba(217, 144, 33, 0.10);
  border: 1px solid rgba(217, 144, 33, 0.32);
  border-radius: 3px;
}
.chip-num {
  color: var(--diverge-amber-soft);
}
.chip-label {
  color: var(--diverge-amber-soft);
  opacity: 0.85;
}

/* Cycler pill — Phase 6 wires interactive state. Disabled (typewriter
   in flight) renders dimmed; enabled (post-landing) reads as a quiet
   mono pill, never a CTA button. Briefly commits on click. */
.cycler-pill {
  margin-left: auto;
  padding: 4px 10px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.005em;
  color: var(--t3);
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--warm-card-border);
  border-radius: 4px;
  cursor: not-allowed;
  user-select: none;
  white-space: nowrap;
  transition: background var(--dur-1) var(--ease-in),
    border-color var(--dur-1) var(--ease-in),
    color var(--dur-1) var(--ease-in),
    opacity var(--dur-1) var(--ease-in);
  opacity: 0.55;
}
.cycler-pill.is-enabled {
  cursor: pointer;
  color: var(--t2);
  background: rgba(255, 255, 255, 0.025);
  border-color: var(--warm-card-border-hover);
  opacity: 1;
}
.cycler-pill.is-enabled:hover {
  color: var(--t1);
  background: rgba(22, 166, 121, 0.06);
  border-color: rgba(22, 166, 121, 0.32);
}
.cycler-pill.is-enabled:active {
  background: rgba(22, 166, 121, 0.10);
  border-color: rgba(22, 166, 121, 0.50);
}
.cycler-pill:focus-visible {
  outline: var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

/* Phase 7 P1 #3 — at viewports below 900px the header strip is over-
   packed: the PR #100 micro-label and the "boxes / divergences" meta
   compete with the cycler pill for space. The micro-label is purely
   informational; drop it first. The boxes-meta is small but useful;
   keep it. The shipment id, divergence chip, and cycler pill (which
   is interactive and Phase 6.5 ratified as always-visible) all stay. */
@media (max-width: 899px) {
  .ship-header {
    flex-wrap: wrap;
    gap: 8px;
  }
  .primary-label {
    display: none;
  }
}
</style>

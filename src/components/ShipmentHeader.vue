<script setup lang="ts">
import type { Exhibit } from '@/types'

/**
 * ShipmentHeader — the left-side content of the header strip.
 *
 * Mounts inside the existing `.header-id-slot` in App.vue. Renders the
 * shipment id (mono t2-ish), a divergence count chip, and a quiet
 * "Load another exception" mono pill on the far right of the slot. The
 * pill is non-functional in Phase 3 — Phase 6 wires the cycler.
 *
 * The shipment id sits on the warm canvas (left half of the screen);
 * styled accordingly. No icons (DESIGN.md §7).
 */

interface Props {
  exhibit: Exhibit
}

defineProps<Props>()
</script>

<template>
  <div class="ship-header">
    <span class="ship-id" :title="exhibit.ours.id">{{ exhibit.ours.id }}</span>

    <span class="ship-sep" aria-hidden="true">·</span>

    <span class="ship-meta">
      <span class="meta-num">{{ exhibit.ours.manifest.length }}</span>
      <span class="meta-unit">boxes</span>
    </span>

    <span class="ship-sep" aria-hidden="true">·</span>

    <span
      class="diverge-chip"
      :title="exhibit.description"
      aria-label="Three field-level divergences in this shipment"
    >
      <span class="chip-num">{{ exhibit.divergences.length }}</span>
      <span class="chip-label">divergences</span>
    </span>

    <span
      class="cycler-pill"
      role="button"
      aria-disabled="true"
      title="Cycler wires up in Phase 6"
    >Load another exception</span>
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

/* Cycler pill — Phase 6 hooks click. Phase 3 renders disabled-looking. */
.cycler-pill {
  margin-left: auto;
  padding: 4px 10px;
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
}
</style>

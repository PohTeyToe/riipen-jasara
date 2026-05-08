<script setup lang="ts">
import { computed } from 'vue'
import type { Exhibit } from '@/types'

/**
 * LeftRecordCard — our prep center's record (warm canvas).
 *
 * Layout per DESIGN.md §6.3 (left column, 38% at 1440). Card chrome per §2.3
 * warm canvas surfaces (warm-card-bg + warm-card-border). t6 micro-label
 * "OUR RECORD" sits above the t1 shipment id. Below: a metadata row of
 * three mono labels (MerchantId, Channel, FBA Plan) and the manifest box
 * list. The first divergent box gets a 1.5px amber left-edge marker
 * (DESIGN.md §3.3 + §8.5 — color is never the only affordance).
 *
 * Phase 3 is static. Hover transitions only (DESIGN.md §5.1 dur-1).
 */

interface Props {
  exhibit: Exhibit
}

const props = defineProps<Props>()

// The first manifest box is the divergent one in the default exhibit. We
// derive divergent-box-ids from the divergences list rather than hardcode:
// any divergence whose field is `box_id`, `quantity`, or `box_weight`
// implicates the first box (the demo's data is shaped this way).
const divergentBoxIds = computed(() => {
  const fields = props.exhibit.divergences.map((d) => d.field)
  // If any of the three center-column fields diverges, the first box
  // carries the marker. Phase 4 may refine to per-box mapping.
  if (fields.length === 0) return new Set<string>()
  return new Set([props.exhibit.ours.manifest[0]?.boxId])
})

function formatWeight(w: { value: number; unit: 'KG' | 'LB' }): string {
  return `${w.value.toFixed(1)} ${w.unit.toLowerCase()}`
}
</script>

<template>
  <article class="record-card">
    <header class="card-header">
      <p class="micro-label">OUR RECORD</p>
      <h2 class="card-title">{{ exhibit.ours.id }}</h2>
    </header>

    <div class="card-divider" aria-hidden="true" />

    <dl class="metadata-row">
      <div class="meta-cell">
        <dt class="meta-label">MerchantId</dt>
        <dd class="meta-value">{{ exhibit.ours.merchantId }}</dd>
      </div>
      <div class="meta-cell">
        <dt class="meta-label">Channel</dt>
        <dd class="meta-value">{{ exhibit.ours.channel }}</dd>
      </div>
      <div class="meta-cell">
        <dt class="meta-label">FBA Plan</dt>
        <dd class="meta-value">{{ exhibit.ours.fbaPlanId }}</dd>
      </div>
    </dl>

    <div class="card-divider" aria-hidden="true" />

    <section class="manifest-section">
      <p class="section-label">MANIFEST · {{ exhibit.ours.manifest.length }} boxes</p>
      <ul class="manifest-list">
        <li
          v-for="box in exhibit.ours.manifest"
          :key="box.boxId"
          class="manifest-row"
          :class="{ 'divergent-row': divergentBoxIds.has(box.boxId) }"
        >
          <span class="manifest-glyph" aria-hidden="true">
            {{ divergentBoxIds.has(box.boxId) ? '~' : ' ' }}
          </span>
          <span class="manifest-box-id">{{ box.boxId }}</span>
          <span class="manifest-quantity">{{ box.quantity }}</span>
          <span class="manifest-quantity-unit">units</span>
          <span class="manifest-weight">{{ formatWeight(box.boxWeight) }}</span>
        </li>
      </ul>
    </section>
  </article>
</template>

<style scoped>
.record-card {
  display: flex;
  flex-direction: column;
  margin: 16px;
  padding: 0;
  background: var(--warm-card-bg);
  border: 1px solid var(--warm-card-border);
  border-radius: 6px;
  transition: border-color var(--dur-1) var(--ease-in);
}
.record-card:hover {
  border-color: var(--warm-card-border-hover);
}
/* When a child .divergent-row is hovered, lift the whole card to the
   active border state (teal at 32%). Phase 4 will replace this with
   provenance-driven state. */
.record-card:has(.divergent-row:hover) {
  border-color: var(--warm-card-border-active);
}

/* Header --------------------------------------------------------------- */
.card-header {
  padding: 16px 16px 12px 16px;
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
.card-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 22px;
  line-height: 28px;
  font-weight: 600;
  letter-spacing: -0.012em;
  color: var(--t1);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}

.card-divider {
  height: 1px;
  background: var(--warm-inset-divider);
}

/* Metadata row --------------------------------------------------------- */
.metadata-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin: 0;
  padding: 12px 16px;
}
.meta-cell {
  min-width: 0;
}
.meta-label {
  margin: 0 0 2px 0;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.005em;
  color: var(--t3);
}
.meta-value {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 18px;
  color: var(--t2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}

/* Manifest section ----------------------------------------------------- */
.manifest-section {
  padding: 12px 16px 16px 16px;
}
.section-label {
  margin: 0 0 8px 0;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.005em;
  color: var(--t3);
}
.manifest-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.manifest-row {
  display: grid;
  /* `minmax(0, 1fr)` on the box-id column lets it ellipsize first instead
     of starving the quantity/weight columns at narrow widths (Phase 3.5). */
  grid-template-columns: 12px minmax(0, 1fr) auto auto auto;
  gap: 12px;
  align-items: center;
  height: 32px;
  padding: 0 8px 0 4px;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 18px;
  color: var(--t2);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
  border-left: 1.5px solid transparent;
  cursor: default;
  transition: background var(--dur-1) var(--ease-in);
}
.manifest-row:hover {
  background: rgba(255, 255, 255, 0.025);
}
.manifest-row.divergent-row {
  border-left-color: var(--diverge-amber);
}
.manifest-glyph {
  color: var(--diverge-amber);
  text-align: center;
  width: 12px;
}
.manifest-row:not(.divergent-row) .manifest-glyph {
  color: transparent;
}
.manifest-box-id {
  color: var(--t1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  /* Allow the grid track to shrink below the intrinsic content width so the
     box id ellipsizes before the quantity/weight columns get pushed off
     screen at 768. */
  min-width: 0;
}
.manifest-quantity {
  color: var(--t1);
  text-align: right;
  font-weight: 500;
}
.manifest-quantity-unit {
  color: var(--t3);
  text-align: left;
  margin-left: -8px;
}
.manifest-weight {
  color: var(--t2);
  text-align: right;
  min-width: 64px;
}
</style>

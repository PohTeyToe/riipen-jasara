<script setup lang="ts">
import { computed } from 'vue'
import type { Exhibit } from '@/types'
import type { FieldKind, HoverSource } from '@/composables/provenance'

/**
 * LeftRecordCard — our prep center's record (warm canvas).
 *
 * Phase 4 wires hover provenance: each cell that maps to a divergence
 * field exposes `data-source-field="<kind>"` and emits hover events so
 * the ConnectorOverlay can draw a bezier to the matching diff row.
 */

interface Props {
  exhibit: Exhibit
  /** Active provenance field, if any (drives row highlighting). */
  activeField: FieldKind | null
}
interface Emits {
  (e: 'hover-field', field: FieldKind | null, src: HoverSource): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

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

function onCellEnter(field: FieldKind): void {
  emit('hover-field', field, 'ours')
}
function onCellLeave(field: FieldKind): void {
  emit('hover-field', null, 'ours')
}
</script>

<template>
  <article class="record-card">
    <header class="card-header">
      <p class="micro-label">PREP RECORD</p>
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
          v-for="(box, idx) in exhibit.ours.manifest"
          :key="box.boxId"
          class="manifest-row"
          :class="{
            'divergent-row': divergentBoxIds.has(box.boxId),
            'is-active': activeField !== null && idx === 0,
          }"
        >
          <span class="manifest-glyph" aria-hidden="true">
            {{ divergentBoxIds.has(box.boxId) ? '~' : ' ' }}
          </span>
          <span
            class="manifest-box-id"
            :data-source-field="idx === 0 ? 'box_id' : null"
            :class="{ 'cell-active': idx === 0 && activeField === 'box_id' }"
            @mouseenter="idx === 0 && onCellEnter('box_id')"
            @mouseleave="idx === 0 && onCellLeave('box_id')"
          >{{ box.boxId }}</span>
          <span
            class="manifest-quantity"
            :data-source-field="idx === 0 ? 'quantity' : null"
            :class="{ 'cell-active': idx === 0 && activeField === 'quantity' }"
            @mouseenter="idx === 0 && onCellEnter('quantity')"
            @mouseleave="idx === 0 && onCellLeave('quantity')"
          >{{ box.quantity }}</span>
          <span class="manifest-quantity-unit">units</span>
          <span
            class="manifest-weight"
            :data-source-field="idx === 0 ? 'box_weight' : null"
            :class="{ 'cell-active': idx === 0 && activeField === 'box_weight' }"
            @mouseenter="idx === 0 && onCellEnter('box_weight')"
            @mouseleave="idx === 0 && onCellLeave('box_weight')"
          >{{ formatWeight(box.boxWeight) }}</span>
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
/* Phase 4: card-level border activation comes from provenance state.
   When ConnectorOverlay is drawing TO this card, an outer wrapper or
   parent class can lift the border. Inline `:has` removed in favor of
   provenance-driven highlighting at the cell level. */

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
  /* Identifiers like MerchantId and FBA Plan are paste-targets; allow
     horizontal scroll within the cell rather than truncating on narrow
     widths (Phase 7 P1 #2). */
  overflow-x: auto;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}

/* At 1024 the three-column meta row can't fit MerchantId
   (`A2WK1ZJ8L0XQ4P`) and FBA Plan (`FBA17XY8M2Q`) side-by-side. Stack
   vertically below ~1100px so each label/value pair gets its own line
   and identifiers render in full. */
@media (max-width: 1100px) {
  .metadata-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  .meta-cell {
    display: flex;
    align-items: baseline;
    gap: 8px;
  }
  .meta-label {
    margin: 0;
    flex-shrink: 0;
    min-width: 80px;
  }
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

/* Provenance highlight — when a diff row is hovered, the matching cell
   on this card lights up with a teal background wash. Reduced-motion
   inherits the same outline since no SVG connector renders. */
.manifest-box-id,
.manifest-quantity,
.manifest-weight {
  border-radius: 2px;
  padding: 0 2px;
  margin: 0 -2px;
  transition: background var(--dur-1) var(--ease-in),
    color var(--dur-1) var(--ease-in);
}
.cell-active {
  background: rgba(22, 166, 121, 0.14);
  color: var(--accent-teal-soft);
  outline: 1px solid rgba(22, 166, 121, 0.32);
}
.manifest-row.is-active {
  background: rgba(22, 166, 121, 0.04);
}
</style>

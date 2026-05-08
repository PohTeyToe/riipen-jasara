<script setup lang="ts">
import type { DivergenceRow, Exhibit } from '@/types'

/**
 * DiffColumn — center column straddling the canvas hairline.
 *
 * Layout per DESIGN.md §6.3 (24% at 1440 between left/right cards). The
 * column's seam-bridging behavior — rows that visually cut through the
 * warm/cool divider — is implemented via a graphite mid-tone fill on
 * each row plus an outward 12px box-shadow that washes onto both
 * canvases. DESIGN.md §6.3 last paragraph: "Rows in the center column
 * have a `box-shadow` on each side that washes outward 12px; the row
 * appears to bridge the canvases."
 *
 * Each row carries TWO affordances per DESIGN.md §8.5: severity color
 * AND a leading mono glyph. `~` for divergence amber, `=` for resolved
 * teal, `!` for hard-block rose. The compound-key option for `box_id`
 * shows a quiet "compound key" hint on the right.
 *
 * Phase 3 is static. Hover state is allowed (DESIGN.md §5.1 dur-1).
 */

interface Props {
  exhibit: Exhibit
}

defineProps<Props>()

function severityGlyph(s: DivergenceRow['severity']): string {
  switch (s) {
    case 'block':
      return '!'
    case 'amber':
      return '~'
    case 'info':
      return '·'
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
</script>

<template>
  <section class="diff-column" aria-label="Field-level divergences">
    <header class="diff-header">
      <p class="micro-label">DIVERGENCES</p>
      <span class="diff-count">{{ exhibit.divergences.length }}</span>
    </header>

    <ul class="diff-list">
      <li
        v-for="row in exhibit.divergences"
        :key="row.field"
        class="diff-row"
        :class="severityClass(row.severity)"
        tabindex="0"
      >
        <span
          class="sev-glyph"
          :class="severityClass(row.severity)"
          aria-hidden="true"
        >{{ severityGlyph(row.severity) }}</span>

        <span class="field-name">{{ row.field }}</span>

        <span class="value-pair">
          <span class="ours-value" :title="row.oursValue">{{ row.oursValue }}</span>
          <span class="vs" aria-hidden="true">↔</span>
          <span class="theirs-value" :title="row.theirsValue">{{ row.theirsValue }}</span>
        </span>

        <span class="resolution-hint">{{ resolutionLabel(row.recommendedResolution) }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.diff-column {
  /* The column sits inside the canvas grid. Its background uses canvas-mid
     (a graphite halfway between warm and cool) so the column reads as the
     seam itself. DESIGN.md §6.3 prescribes a "graphite mid-tone" or
     "subtle glow" on the seam side — we use the mid-tone fill as the
     primary affordance and rely on the canvas-divider hairline being
     visible behind any non-row gap. */
  position: relative;
  height: 100%;
  padding: 16px 12px;
  /* Mid-tone fills the entire column. Reads as a 3rd surface bridging the
     two canvases. */
  background: linear-gradient(
    to right,
    var(--canvas-warm) 0%,
    #161920 50%,
    var(--canvas-cool) 100%
  );
}

/* Header --------------------------------------------------------------- */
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

/* Row list ------------------------------------------------------------- */
.diff-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.diff-row {
  display: grid;
  /* sev-glyph (16) | field-name (auto) | value-pair (1fr) | resolution (auto).
     Inner gaps tightened to 8px so a 322px row at 1440 fits all four columns
     without truncating the theirs-value. The value-pair gets `min-width: 0`
     to participate in flex/grid overflow correctly. */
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
  transition: background var(--dur-1) var(--ease-in),
    border-color var(--dur-1) var(--ease-in);
  /* Outward shadow on both sides — bridges onto warm and cool canvases.
     DESIGN.md §6.3 last paragraph: "12px wash onto both canvases." */
  box-shadow:
    -12px 0 12px -12px rgba(255, 255, 255, 0.02),
    12px 0 12px -12px rgba(0, 0, 0, 0.20);
}
.diff-row:hover {
  background: rgba(255, 255, 255, 0.04);
  border-color: rgba(255, 255, 255, 0.08);
}
.diff-row.sev-amber {
  border-left-color: var(--diverge-amber);
}
.diff-row.sev-block {
  border-left-color: var(--block-rose);
}
.diff-row.sev-info {
  border-left-color: rgba(22, 166, 121, 0.32);
}

/* Severity glyph (DESIGN.md §8.5 second affordance) ------------------ */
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

/* Field name ----------------------------------------------------------- */
.field-name {
  color: var(--t1);
  font-weight: 500;
  white-space: nowrap;
}

/* Value pair ----------------------------------------------------------- */
.value-pair {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}
.value-pair .ours-value {
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
}
.value-pair .theirs-value {
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ours-value {
  color: var(--t2);
  /* Slightly warm-tinted: warmer mid-tier reads as "our side." */
  text-shadow: 0 0 0 var(--t2);
}
.theirs-value {
  color: var(--t2);
}
/* Use opacity tweaks rather than inventing a hex to differentiate sides;
   DESIGN.md §2.4 keeps a single text ramp across both canvases. */
.ours-value {
  opacity: 0.92;
}
.theirs-value {
  opacity: 0.92;
}
.vs {
  color: var(--t3);
  font-size: 11px;
}

/* Resolution hint ------------------------------------------------------ */
.resolution-hint {
  font-size: 10px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--t3);
  white-space: nowrap;
  padding: 2px 6px;
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-radius: 3px;
  font-weight: 500;
}
.diff-row:hover .resolution-hint {
  color: var(--t2);
  border-color: rgba(255, 255, 255, 0.08);
}
</style>

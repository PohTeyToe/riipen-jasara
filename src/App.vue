<script setup lang="ts">
import { ref } from 'vue'
import AboutDialog from './components/AboutDialog.vue'
import AuditRow from './components/AuditRow.vue'
import LeftRecordCard from './components/LeftRecordCard.vue'
import RightAmazonPayloadCard from './components/RightAmazonPayloadCard.vue'
import DiffColumn from './components/DiffColumn.vue'
import ShipmentHeader from './components/ShipmentHeader.vue'
import { exhibits } from '@/data/exhibits'

/**
 * App.vue — Reconcile Theater shell (Phase 3).
 *
 * Phase 3 mounts the three center surfaces in their final visual state:
 *   - LeftRecordCard (warm canvas) — our prep center's record
 *   - DiffColumn (straddles canvas seam) — three divergence rows
 *   - RightAmazonPayloadCard (cool canvas) — Amazon's listInboundPlanBoxes
 * Plus the ShipmentHeader in the header strip and a real AuditRow at the
 * bottom (replaces the static disclaimer placeholder).
 *
 * No motion beyond hover. Phase 4 owns typewriter, diff materialization,
 * and resolution panel. Phase 5 owns the webhook drawer.
 *
 * Single source of truth for the exhibit: `currentExhibit`. Phase 6 wires
 * the cycler to swap this ref between exhibits[0..2].
 */

const aboutOpen = ref(false)
const currentExhibit = ref(exhibits[0])
</script>

<template>
  <div class="app-root">
    <!-- Two-tone canvas (DESIGN.md §2). Sits behind everything; the hairline
         divider is its own element so the asymmetric box-shadows (§2.2) read
         correctly on both sides. -->
    <div class="canvas-warm" aria-hidden="true" />
    <div class="canvas-cool" aria-hidden="true" />
    <div class="canvas-divider" aria-hidden="true" />

    <header class="header-strip">
      <!-- Shipment id slot (left). Phase 3 mounts ShipmentHeader. -->
      <div class="header-id-slot" data-slot="shipment-id">
        <ShipmentHeader :exhibit="currentExhibit" />
      </div>

      <!-- Concept pill (DESIGN.md §9). Always visible, top-right, click → about modal. -->
      <button
        type="button"
        class="concept-pill"
        aria-label="About this concept demo"
        @click="aboutOpen = true"
      >&lt;concept /&gt;</button>
    </header>

    <!-- Main reconcile area (DESIGN.md §6.3). Three columns: left record card,
         center diff column, right Amazon payload card. The center column
         straddles the hairline by design (§6.3 last paragraph). -->
    <main class="reconcile-area" role="main">
      <section class="record-slot" data-slot="record-card" aria-label="Our prep record">
        <LeftRecordCard :exhibit="currentExhibit" />
      </section>
      <section class="diff-slot" data-slot="diff-column" aria-label="Divergences">
        <DiffColumn :exhibit="currentExhibit" />
      </section>
      <section class="payload-slot" data-slot="amazon-payload" aria-label="Amazon listInboundPlanBoxes payload">
        <RightAmazonPayloadCard :exhibit="currentExhibit" />
      </section>
    </main>

    <!-- Audit row strip (DESIGN.md §6.6). 28px tall, flush to viewport bottom,
         single mono line. Phase 3 mounts the first audit entry from the
         current exhibit; Phase 4 will append entries on resolution. -->
    <footer class="audit-strip">
      <AuditRow :entry="currentExhibit.ours.audit[0] ?? null" />
    </footer>

    <AboutDialog :open="aboutOpen" @close="aboutOpen = false" />
  </div>
</template>

<style scoped>
.app-root {
  position: relative;
  display: grid;
  grid-template-rows: var(--header-strip-h) 1fr var(--audit-row-h);
  /* Explicit single-column track with `minmax(0, 1fr)` so the implicit column
     can shrink below intrinsic content width — without this the JSON body
     forces the .app-root grid column to ~1000px at 768. */
  grid-template-columns: minmax(0, 1fr);
  min-height: 100vh;
  width: 100%;
  color: var(--t2);
  overflow-x: hidden;
}

/* Canvas layers ----------------------------------------------------------- */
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
  /* Hairline at the canvas seam (DESIGN.md §2.2). 1px solid, asymmetric
     shadow: faint highlight on the cool side, deeper shadow on the warm side. */
  left: 50%;
  width: 1px;
  margin-left: -0.5px;
  background: var(--hairline);
  box-shadow:
    1px 0 0 0 rgba(255, 255, 255, 0.02),
    -1px 0 0 0 rgba(0, 0, 0, 0.40);
}

/* Header strip (DESIGN.md §6.6, §9.3) ------------------------------------- */
.header-strip {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-strip-h);
  padding: 0 16px;
  /* No background — the canvas underlay shows through so the warm/cool split
     extends through the header. No bottom border either; DESIGN.md §2.2
     reserves the canvas seam as the only hairline on screen. */
}
.header-id-slot {
  flex: 1;
  display: flex;
  align-items: center;
  min-height: 24px;
  /* Allow the cycler pill (margin-left: auto) inside ShipmentHeader to
     push to the slot's right edge while leaving room for the concept pill. */
  margin-right: 16px;
}

/* Concept pill (DESIGN.md §9.2) ------------------------------------------- */
.concept-pill {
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

/* Main reconcile area (DESIGN.md §6.3) ------------------------------------ */
.reconcile-area {
  position: relative;
  z-index: 1;
  display: grid;
  /* 34% / 32% / 34% — rebalanced from the original 38/24/38 (Phase 3.5).
     Central identifiers like `MFC-44021-A` and `12.6 kg` were ellipsizing
     in the diff column; ~115px pulled inward fixes the truncation without
     starving the cards. Gutter is the canvas hairline itself, not a column. */
  grid-template-columns: 34fr 32fr 34fr;
  align-items: stretch;
  min-height: 0;
  /* The reconcile-area is itself a grid item of `.app-root`; without
     `min-width: 0` it cannot shrink below the JSON body's intrinsic
     content width and overflows the viewport at 768. */
  min-width: 0;
}
.record-slot,
.diff-slot,
.payload-slot {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  min-width: 0;
}

/* 1024 viewport adjustments (DESIGN.md §6.4) ------------------------------ */
@media (max-width: 1280px) {
  .reconcile-area {
    /* 32 / 36 / 32 at 1024 — slightly more weight to the diff column at
       the smaller breakpoint to absorb shorter card widths gracefully. */
    grid-template-columns: 32fr 36fr 32fr;
  }
}

/* 768 viewport — canvas split rotates to top/bottom stripes (§6.5) -------- */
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

/* Audit row strip (DESIGN.md §6.6) ---------------------------------------- */
.audit-strip {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  height: var(--audit-row-h);
  /* No top border — region separation comes from mono font + audit-row-h.
     DESIGN.md §2.2 reserves the canvas seam as the only hairline on screen. */
}
</style>

<script setup lang="ts">
import { ref } from 'vue'
import AboutDialog from './components/AboutDialog.vue'

/**
 * App.vue — Reconcile Theater shell (Phase 2).
 *
 * Renders:
 *   - dark two-tone canvas (warm left half + cool right half, hairline divider)
 *   - sticky header strip with shipment-id slot (left) and <concept /> pill (right)
 *   - empty main reconcile area (cards mount in Phase 3)
 *   - empty bottom audit row strip (data wires in Phase 4)
 *   - About dialog wired to the concept pill
 *
 * No card content, no motion, no diff, no webhook drawer at this phase.
 * Tokens, dimensions, and palette per DESIGN.md §2/§3/§4/§5/§6.
 */

const aboutOpen = ref(false)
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
      <!-- Shipment id slot (left). Phase 3 mounts the SHP-44021 mono ident +
           sync metadata here. Empty placeholder for now. -->
      <div class="header-id-slot" data-slot="shipment-id" />

      <!-- Concept pill (DESIGN.md §9). Always visible, top-right, click → about modal. -->
      <button
        type="button"
        class="concept-pill"
        aria-label="About this concept demo"
        @click="aboutOpen = true"
      >&lt;concept /&gt;</button>
    </header>

    <!-- Main reconcile area (DESIGN.md §6.3). Three columns reserved by
         CSS grid: left record card, center diff column, right Amazon payload
         card. Phase 3 mounts the cards. The center column straddles the
         hairline by design (§6.3 last paragraph). -->
    <main class="reconcile-area" role="main">
      <section class="record-slot" data-slot="record-card" aria-label="Our prep record" />
      <section class="diff-slot" data-slot="diff-column" aria-label="Divergences" />
      <section class="payload-slot" data-slot="amazon-payload" aria-label="Amazon listInboundPlanBoxes payload" />
    </main>

    <!-- Audit row strip (DESIGN.md §6.6). 28px tall, flush to viewport bottom,
         single mono line. Phase 4 mounts an AuditRow component here. -->
    <footer class="audit-strip">
      <div class="audit-disclaimer">
        Concept-level mock · mock data only · not derived from any internal source · not affiliated with PrepBusiness or Jasara
      </div>
    </footer>

    <AboutDialog :open="aboutOpen" @close="aboutOpen = false" />
  </div>
</template>

<style scoped>
.app-root {
  position: relative;
  display: grid;
  grid-template-rows: var(--header-strip-h) 1fr var(--audit-row-h);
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
  /* Phase 3 fills this. */
  min-height: 24px;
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
  /* 38% / 24% / 38% — gutter is the canvas hairline itself, not a column. */
  grid-template-columns: 38fr 24fr 38fr;
  align-items: stretch;
  min-height: 0;
}
.record-slot,
.diff-slot,
.payload-slot {
  /* Empty placeholder regions for Phase 2. Phase 3 mounts cards. */
  min-height: 100%;
}

/* 1024 viewport adjustments (DESIGN.md §6.4) ------------------------------ */
@media (max-width: 1280px) {
  .reconcile-area {
    grid-template-columns: 36fr 28fr 36fr;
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
  padding: 0 16px;
  /* No top border — region separation comes from mono font + audit-row-h.
     DESIGN.md §2.2 reserves the canvas seam as the only hairline on screen. */
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 16px;
  color: var(--t3);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
  white-space: nowrap;
  overflow: hidden;
}
.audit-disclaimer {
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

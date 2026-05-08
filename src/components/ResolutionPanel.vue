<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { DivergenceRow } from '@/types'
import type { ResolutionRule } from '@/composables/resolutions'

/**
 * ResolutionPanel — inline panel that opens beneath a divergence row when
 * the operator clicks it. Three options as radio-like chips:
 *   - Trust ours        (the local manifest record wins)
 *   - Trust Amazon      (the SP-API value wins)
 *   - Compound key      (only valid for box_id; cites PR #100)
 *
 * For the box_id row the compound-key chip is pre-selected; hover/focus
 * over it surfaces a tooltip with the v0.11.3 PR #100 citation and a
 * link to https://github.com/jasara/php-amzn-selling-partner-api/pull/100.
 *
 * Click commits via emit('commit', rule). Parent (DiffColumn) routes
 * through the resolutions store, which advances the phase clock when
 * all three rows are resolved.
 *
 * Wow #3 lives here. The compound-key tooltip is the only tooltip in
 * the entire demo per DESIGN.md §10 ("Tooltip on every element — no").
 */

interface Props {
  row: DivergenceRow
  /** Currently committed rule for this field, or undefined if pending. */
  committed: ResolutionRule | undefined
}
interface Emits {
  (e: 'commit', rule: ResolutionRule): void
  (e: 'close'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

/**
 * Compound-key option only renders for `box_id` divergences. For
 * quantity / box_weight, the chip is hidden — DESIGN.md §10 forbids
 * graying out as a UI tell, hide instead.
 */
const compoundAvailable = computed(() => props.row.field === 'box_id')

/** Pre-selection: for box_id, compound_key is the recommended default. */
const focused = ref<ResolutionRule | null>(
  compoundAvailable.value ? 'compound_key' : props.row.recommendedResolution
)

/** Hover state on the compound-key chip → reveals PR #100 tooltip. */
const tooltipOpen = ref<boolean>(false)

watch(
  () => props.row.field,
  () => {
    focused.value = compoundAvailable.value
      ? 'compound_key'
      : props.row.recommendedResolution
  }
)

function chipClass(rule: ResolutionRule): string[] {
  const c: string[] = ['chip', `chip-${rule}`]
  if (props.committed === rule) c.push('committed')
  if (focused.value === rule && props.committed === undefined) c.push('focused')
  return c
}

function chipLabel(rule: ResolutionRule): string {
  if (props.committed === rule) {
    if (rule === 'compound_key') return 'RESOLVED · compound key'
    if (rule === 'trust_ours') return 'RESOLVED · trust ours'
    return 'RESOLVED · trust amazon'
  }
  switch (rule) {
    case 'compound_key':
      return 'compound key'
    case 'trust_ours':
      return 'trust ours'
    case 'trust_theirs':
      return 'trust amazon'
  }
}

function onPick(rule: ResolutionRule): void {
  if (props.committed !== undefined) return // already committed; locked
  focused.value = rule
  emit('commit', rule)
}

function showTooltip(rule: ResolutionRule): void {
  if (rule !== 'compound_key') return
  tooltipOpen.value = true
}
function hideTooltip(): void {
  tooltipOpen.value = false
}
</script>

<template>
  <div class="resolution-panel" role="group" aria-label="Resolution options">
    <p class="panel-explainer">
      Pick a rule. The committed value writes to the audit row.
    </p>
    <div class="chip-row">
      <button
        type="button"
        :class="chipClass('trust_ours')"
        :aria-pressed="committed === 'trust_ours'"
        @click="onPick('trust_ours')"
      >{{ chipLabel('trust_ours') }}</button>
      <button
        type="button"
        :class="chipClass('trust_theirs')"
        :aria-pressed="committed === 'trust_theirs'"
        @click="onPick('trust_theirs')"
      >{{ chipLabel('trust_theirs') }}</button>
      <button
        v-if="compoundAvailable"
        type="button"
        :class="chipClass('compound_key')"
        :aria-pressed="committed === 'compound_key'"
        @click="onPick('compound_key')"
        @mouseenter="showTooltip('compound_key')"
        @mouseleave="hideTooltip"
        @focusin="showTooltip('compound_key')"
        @focusout="hideTooltip"
      >{{ chipLabel('compound_key') }}</button>
    </div>

    <Transition name="tooltip-fade">
      <div
        v-if="tooltipOpen && compoundAvailable && committed === undefined"
        class="pr-tooltip"
        role="tooltip"
      >
        <p class="tooltip-line">
          Concept handler, same shape as the v0.11.3 fix in
          <code>jasara/php-amzn-selling-partner-api</code> PR #100. When
          SP-API returns <code>box_id: null</code>, fall back to
          <code>(externalContainerIdentifier, fbaInboundPlanId)</code>
          as a compound match key.
        </p>
        <a
          class="tooltip-link"
          href="https://github.com/jasara/php-amzn-selling-partner-api/pull/100"
          target="_blank"
          rel="noopener noreferrer"
          @mousedown.stop
          @click.stop
        >github.com/jasara/php-amzn-selling-partner-api/pull/100 ↗</a>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.resolution-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 4px 0 0 0;
  padding: 10px 12px 12px 12px;
  background: rgba(0, 0, 0, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-left: 1.5px solid var(--accent-teal-deep);
  border-radius: 3px;
}
.panel-explainer {
  margin: 0;
  font-family: var(--font-body);
  font-size: 12px;
  line-height: 16px;
  color: var(--t3);
}
.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  position: relative;
}

/* Chips ------------------------------------------------------------------ */
.chip {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 12px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.005em;
  color: var(--t2);
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--warm-card-border);
  border-radius: 4px;
  cursor: pointer;
  transition: background var(--dur-1) var(--ease-in),
    border-color var(--dur-1) var(--ease-in),
    color var(--dur-2) var(--ease-out);
  white-space: nowrap;
}
.chip:hover {
  background: rgba(255, 255, 255, 0.04);
  border-color: var(--warm-card-border-hover);
}
.chip.focused {
  border-color: rgba(22, 166, 121, 0.32);
  background: rgba(22, 166, 121, 0.06);
  color: var(--accent-teal-soft);
}
.chip.committed {
  background: var(--accent-teal-deep);
  border-color: var(--accent-teal);
  color: var(--t1);
  cursor: default;
}
.chip:focus-visible {
  outline: var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

/* PR #100 tooltip -------------------------------------------------------- */
/* Renders inline as a flow element below the chip-row so it never
   overflows the viewport. Looks like an explanatory note bound to the
   compound-key chip; the citation reads as part of the panel rather
   than a floating popover. */
.pr-tooltip {
  margin-top: 8px;
  padding: 10px 12px;
  background: #0c0e13;
  border: 1px solid rgba(22, 166, 121, 0.32);
  border-radius: 4px;
}
.tooltip-line {
  margin: 0 0 6px 0;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 16px;
  color: var(--t2);
}
.tooltip-line code {
  color: var(--accent-teal-soft);
  font-family: var(--font-mono);
  font-size: 11px;
}
.tooltip-link {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--accent-teal-soft);
  text-decoration: none;
  border-bottom: 1px dotted rgba(22, 166, 121, 0.50);
}
.tooltip-link:hover {
  color: var(--t1);
  border-bottom-color: var(--accent-teal);
}

.tooltip-fade-enter-active,
.tooltip-fade-leave-active {
  transition: opacity var(--dur-1) var(--ease-in);
}
.tooltip-fade-enter-from,
.tooltip-fade-leave-to {
  opacity: 0;
}
</style>

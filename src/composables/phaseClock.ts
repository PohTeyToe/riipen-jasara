// phaseClock.ts — Reconcile Theater state machine.
//
// Lifts the animation state out of components into one shared clock so
// `RightAmazonPayloadCard`, `DiffColumn`, `ResolutionPanel`, and
// `AuditRow` can all gate their own behavior on a single source of
// truth. Phases run linearly start → end on page load and on
// "reset to next exhibit" (Phase 6 reuses the reset hook).
//
// Phases (DESIGN.md §5.2):
//
//   idle               — pre-mount; nothing visible yet animating
//   typing-header      — right card header strip + meta-strip render
//                        in place; meta values appear simultaneously
//                        (no per-char typewriter on meta).      ~400ms
//   typing-body        — JSON body lines stream in char-by-char.
//                        38 chars/sec baseline.                ~1000ms
//   diffs-arriving     — three diff rows materialize 80ms-staggered
//                        with a 240ms slide-up.                ~400ms
//   awaiting-resolutions
//                      — operator clicks each diff row, picks a
//                        resolution chip. No timer; advances when
//                        all three rows are resolved.
//   all-resolved       — audit row writes character-by-character at
//                        42 chars/sec. ~1000ms.
//
// The hook returns reactive refs + advancer functions. Components do
// not own timers; only the App.vue mount calls `start()`.

import { ref, computed, type Ref } from 'vue'

export type Phase =
  | 'idle'
  | 'typing-header'
  | 'typing-body'
  | 'diffs-arriving'
  | 'awaiting-resolutions'
  | 'all-resolved'

export interface PhaseClock {
  /** Current phase. */
  phase: Ref<Phase>
  /** True once `phase` has reached `diffs-arriving` or beyond. */
  cardsLanded: Ref<boolean>
  /** True once `phase` has reached `awaiting-resolutions`. */
  diffsArrived: Ref<boolean>
  /** True once `phase` is `all-resolved`. */
  allResolved: Ref<boolean>
  /** Whether the user has reduced motion enabled. */
  reduced: Ref<boolean>
  /** Kick off the sequence. Idempotent: subsequent calls are ignored. */
  start: () => void
  /** Advance from the current phase to the next. */
  advance: (target: Phase) => void
  /** Reset back to idle (Phase 6 cycler will use this). */
  reset: () => void
}

export function usePhaseClock(): PhaseClock {
  const phase = ref<Phase>('idle')
  const reduced = ref<boolean>(prefersReducedMotion())
  let started = false

  const cardsLanded = computed(
    () =>
      phase.value === 'diffs-arriving' ||
      phase.value === 'awaiting-resolutions' ||
      phase.value === 'all-resolved'
  )
  const diffsArrived = computed(
    () =>
      phase.value === 'awaiting-resolutions' || phase.value === 'all-resolved'
  )
  const allResolved = computed(() => phase.value === 'all-resolved')

  function start(): void {
    if (started) return
    started = true
    if (reduced.value) {
      // Reduced motion: skip directly to awaiting-resolutions. Cards and
      // diffs are visible immediately (their components handle the static
      // fallback). Audit row still waits for resolutions.
      phase.value = 'awaiting-resolutions'
      return
    }
    phase.value = 'typing-header'
  }

  function advance(target: Phase): void {
    phase.value = target
  }

  function reset(): void {
    phase.value = 'idle'
    started = false
  }

  return {
    phase,
    cardsLanded,
    diffsArrived,
    allResolved,
    reduced,
    start,
    advance,
    reset,
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

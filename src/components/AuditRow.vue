<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { formatDateTime, formatRelative } from '@/utils/format'
import { runTypewriter, type TypewriterControl } from '@/composables/typewriter'

/**
 * AuditRow — the single mono row written at the bottom of the screen
 * after a reconcile decision is made (DESIGN.md §6.6, audit row 28px).
 *
 * Phase 4 wires the dynamic write: when `entry` is non-null AND `typing`
 * is true, the row writes character-by-character at 42 chars/sec
 * (DESIGN.md §5.3 audit-row spec). When `typing` is false (initial mount
 * or post-reset), the row renders the current entry statically.
 *
 * Reduced-motion: skip the typewriter, render full row immediately.
 */

interface AuditEntry {
  timestamp: string
  actor: string
  action: string
  subject: string
  note?: string
  eventId: string
}

interface Props {
  entry: AuditEntry | null
  /** When true, animate the entry in via typewriter. */
  typing?: boolean
  /** Skip animations (reduced-motion). */
  reduced?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  typing: false,
  reduced: false,
})

/** Static text used by the typewriter to compute total length. */
const composed = computed(() => {
  if (!props.entry) return ''
  const e = props.entry
  const noteSuffix = e.note ? ` · ${e.note}` : ''
  return `${formatDateTime(e.timestamp)} · ${e.actor} · ${e.action} ${e.subject}${noteSuffix} · ${e.eventId}`
})

const cursor = ref<number>(0)
let control: TypewriterControl | null = null

watch(
  () => [props.entry, props.typing, props.reduced] as const,
  ([entry, typing, reduced]) => {
    control?.stop()
    control = null
    if (!entry) {
      cursor.value = 0
      return
    }
    if (!typing || reduced) {
      cursor.value = composed.value.length
      return
    }
    cursor.value = 0
    // Cadence: budget ~1.0s for the audit row total write (DESIGN.md §5.3).
    // The brief's literal "42 chars/sec" math doesn't match the ~140-char
    // line ending in ~1s — back into the budget instead.
    const len = composed.value.length
    const cadence = Math.max(42, Math.round(len / 1.0))
    const handle = runTypewriter(len, cadence, (count) => {
      cursor.value = count
    })
    control = handle.control
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  control?.stop()
})

const isWriting = computed(() => props.typing && !props.reduced && cursor.value < composed.value.length)
const visibleText = computed(() => composed.value.slice(0, cursor.value))
</script>

<template>
  <div
    v-if="entry"
    class="audit-row"
    role="status"
    aria-live="polite"
  >
    <template v-if="!isWriting">
      <span class="audit-ts" :title="entry.timestamp">{{ formatDateTime(entry.timestamp) }}</span>
      <span class="audit-sep">·</span>
      <span class="audit-actor">{{ entry.actor }}</span>
      <span class="audit-sep">·</span>
      <span class="audit-action">{{ entry.action }} {{ entry.subject }}</span>
      <template v-if="entry.note">
        <span class="audit-sep">·</span>
        <span class="audit-note">{{ entry.note }}</span>
      </template>
      <span class="audit-sep">·</span>
      <span class="audit-event-id">{{ entry.eventId }}</span>
      <span class="audit-rel">{{ formatRelative(entry.timestamp) }}</span>
    </template>
    <template v-else>
      <span class="audit-stream">{{ visibleText }}</span>
      <span class="audit-caret" aria-hidden="true"></span>
    </template>
  </div>
</template>

<style scoped>
.audit-row {
  display: flex;
  align-items: center;
  gap: 8px;
  height: var(--audit-row-h);
  padding: 0 16px;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 18px;
  color: var(--t2);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.audit-ts {
  color: var(--t3);
}
.audit-actor {
  color: var(--t1);
  font-weight: 500;
}
.audit-action {
  color: var(--t2);
}
.audit-note {
  color: var(--t2);
}
.audit-event-id {
  color: var(--t3);
}
.audit-sep {
  color: var(--t3);
}
.audit-rel {
  margin-left: auto;
  color: var(--t3);
  font-size: 11px;
}
.audit-stream {
  color: var(--t2);
  font-family: var(--font-mono);
  white-space: pre;
}
.audit-caret {
  display: inline-block;
  width: 1px;
  height: 14px;
  background: var(--t2);
  vertical-align: -2px;
  animation: audit-blink 600ms steps(2, end) infinite;
}
@keyframes audit-blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .audit-caret { display: none; }
}
</style>

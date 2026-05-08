<script setup lang="ts">
import { formatDateTime, formatRelative } from '@/utils/format'

/**
 * AuditRow — the single mono row written at the bottom of the screen
 * after a reconcile decision is made (DESIGN.md §6.6, audit row 28px).
 *
 * Lifted from the old AuditTrail.vue's per-event styling pattern: timestamp +
 * actor + state-transition string. The multi-event <ol> tree is gone — this
 * component renders ONE entry. Phase 4 wires it to live state.
 */

interface AuditEntry {
  /** ISO 8601 timestamp, rendered as both absolute and relative. */
  timestamp: string
  /** Operator handle that took the action (e.g. "abdallah"). */
  actor: string
  /** Short verb-phrase describing what was reconciled (mono, lowercase). */
  action: string
  /** Optional terse note in mono (e.g. "box_id resolved by compound-key match"). */
  note?: string
  /** Optional event id surfaced after the note (e.g. "evt_01HXGM..."). */
  eventId?: string
}

interface Props {
  entry: AuditEntry | null
}

defineProps<Props>()
</script>

<template>
  <div
    v-if="entry"
    class="audit-row"
    role="status"
    aria-live="polite"
  >
    <span class="audit-ts" :title="entry.timestamp">{{ formatDateTime(entry.timestamp) }}</span>
    <span class="audit-sep">·</span>
    <span class="audit-actor">{{ entry.actor }}</span>
    <span class="audit-sep">·</span>
    <span class="audit-action">{{ entry.action }}</span>
    <template v-if="entry.note">
      <span class="audit-sep">·</span>
      <span class="audit-note">{{ entry.note }}</span>
    </template>
    <template v-if="entry.eventId">
      <span class="audit-sep">·</span>
      <span class="audit-event-id">{{ entry.eventId }}</span>
    </template>
    <span class="audit-rel">{{ formatRelative(entry.timestamp) }}</span>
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
</style>

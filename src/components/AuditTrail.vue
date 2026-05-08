<script setup lang="ts">
import type { ExceptionEvent } from '@/types'
import StatusPill from './StatusPill.vue'
import { formatDateTime, formatRelative } from '@/utils/format'

interface Props {
  events: ExceptionEvent[]
}

defineProps<Props>()
</script>

<template>
  <ol class="relative">
    <li
      v-for="(evt, idx) in events"
      :key="evt.id"
      class="relative pl-9 pb-6 last:pb-0"
    >
      <span
        v-if="idx < events.length - 1"
        class="absolute left-[14px] top-6 h-full w-px bg-ink-200"
        aria-hidden="true"
      />
      <span
        class="absolute left-2 top-1.5 grid h-5 w-5 place-items-center rounded-full border-2 border-white bg-accent-500 ring-1 ring-accent-600"
        aria-hidden="true"
      >
        <span class="h-1.5 w-1.5 rounded-full bg-white" />
      </span>

      <div class="flex flex-wrap items-baseline gap-2">
        <span class="text-sm font-medium text-ink-900">
          {{ evt.actorName }}
        </span>
        <span class="text-xs text-ink-400">
          {{ formatDateTime(evt.timestamp) }}
          <span class="ml-1 text-ink-300">· {{ formatRelative(evt.timestamp) }}</span>
        </span>
      </div>

      <div class="mt-1 flex flex-wrap items-center gap-2 text-xs">
        <StatusPill v-if="evt.priorState" :status="evt.priorState" />
        <span v-if="evt.priorState" class="text-ink-300">to</span>
        <StatusPill :status="evt.nextState" />
      </div>

      <p class="mt-2 text-sm leading-relaxed text-ink-700">{{ evt.note }}</p>
    </li>
  </ol>
</template>

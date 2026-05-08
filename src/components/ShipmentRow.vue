<script setup lang="ts">
import { computed } from 'vue'
import type { Shipment } from '@/types'
import ExceptionBadge from './ExceptionBadge.vue'
import StatusPill from './StatusPill.vue'
import { formatRelative } from '@/utils/format'

interface Props {
  shipment: Shipment
}

const props = defineProps<Props>()

const exceptionTypes = computed(() =>
  Array.from(new Set(props.shipment.exceptions.map((e) => e.type)))
)

const lastEventLabel = computed(() => formatRelative(props.shipment.lastEventAt))
</script>

<template>
  <tr
    class="group cursor-pointer outline-none transition-colors hover:bg-ink-50 focus-visible:bg-ink-50"
    tabindex="0"
    role="link"
  >
    <td class="whitespace-nowrap py-3 pl-5 pr-3 align-middle text-sm">
      <div class="font-mono font-medium text-ink-900">{{ shipment.id }}</div>
      <div class="text-[11px] text-ink-400">{{ shipment.trackingNumber }}</div>
    </td>
    <td class="py-3 pr-3 align-middle text-sm">
      <div class="font-medium text-ink-800">{{ shipment.destinationName }}</div>
      <div class="text-xs text-ink-500">
        {{ shipment.destinationCity }}, {{ shipment.destinationRegion }}
        <span class="ml-1 text-ink-400">· {{ shipment.carrier }}</span>
      </div>
    </td>
    <td class="py-3 pr-3 align-middle text-sm">
      <StatusPill :status="shipment.status" />
    </td>
    <td class="py-3 pr-3 align-middle">
      <div v-if="exceptionTypes.length === 0" class="text-xs text-ink-400">
        clean
      </div>
      <div v-else class="flex flex-wrap items-center gap-1">
        <ExceptionBadge
          v-for="t in exceptionTypes"
          :key="t"
          :type="t"
          size="sm"
        />
        <span
          v-if="shipment.exceptions.length > exceptionTypes.length"
          class="text-[11px] text-ink-400"
        >
          ({{ shipment.exceptions.length }} events)
        </span>
      </div>
    </td>
    <td class="whitespace-nowrap py-3 pr-5 align-middle text-right text-sm tabular-nums text-ink-500">
      {{ lastEventLabel }}
    </td>
  </tr>
</template>

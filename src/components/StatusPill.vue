<script setup lang="ts">
import { computed } from 'vue'
import type { ExceptionState, ShipmentStatus } from '@/types'

type Status = ShipmentStatus | ExceptionState | string

interface Props {
  status: Status
}

const props = defineProps<Props>()

const styleFor: Record<string, string> = {
  // Shipment status
  picked: 'bg-ink-100 text-ink-700 ring-ink-200',
  packed: 'bg-ink-100 text-ink-700 ring-ink-200',
  shipped: 'bg-accent-100 text-accent-800 ring-accent-200',
  delivered: 'bg-accent-50 text-accent-700 ring-accent-200',
  returned: 'bg-rose-50 text-rose-700 ring-rose-200',
  held: 'bg-amber-100 text-amber-700 ring-amber-200',
  // Exception state
  open: 'bg-rose-50 text-rose-700 ring-rose-200',
  investigating: 'bg-amber-100 text-amber-700 ring-amber-200',
  resolved: 'bg-accent-100 text-accent-800 ring-accent-200',
  reshipped: 'bg-accent-50 text-accent-700 ring-accent-200',
  refunded: 'bg-ink-100 text-ink-700 ring-ink-300',
  closed: 'bg-ink-100 text-ink-600 ring-ink-200'
}

const klass = computed(() => styleFor[props.status] ?? 'bg-ink-100 text-ink-700 ring-ink-200')
const label = computed(() => props.status.replace(/_/g, ' '))
</script>

<template>
  <span
    :class="[
      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset',
      klass
    ]"
  >
    {{ label }}
  </span>
</template>

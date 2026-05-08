<script setup lang="ts">
import { computed } from 'vue'
import type { ExceptionType, ExceptionSeverity } from '@/types'
import { EXCEPTION_TYPE_BY_SLUG } from '@/data/exceptionTypes'

interface Props {
  type: ExceptionType
  size?: 'sm' | 'md'
}

const props = withDefaults(defineProps<Props>(), { size: 'md' })

const meta = computed(() => EXCEPTION_TYPE_BY_SLUG[props.type])

const severityClasses: Record<ExceptionSeverity, string> = {
  low: 'bg-amber-50 text-amber-700 ring-amber-200',
  medium: 'bg-amber-100 text-amber-700 ring-amber-200',
  high: 'bg-rose-100 text-rose-700 ring-rose-200'
}

const sizeClasses = computed(() =>
  props.size === 'sm'
    ? 'px-1.5 py-0.5 text-[11px]'
    : 'px-2 py-0.5 text-xs'
)
</script>

<template>
  <span
    v-if="meta"
    :class="[
      'inline-flex items-center gap-1 rounded-full font-medium ring-1 ring-inset whitespace-nowrap',
      severityClasses[meta.severity],
      sizeClasses
    ]"
  >
    <span
      :class="[
        'h-1.5 w-1.5 rounded-full',
        meta.severity === 'high'
          ? 'bg-rose-500'
          : meta.severity === 'medium'
            ? 'bg-amber-500'
            : 'bg-amber-500/70'
      ]"
    />
    {{ meta.label }}
  </span>
</template>

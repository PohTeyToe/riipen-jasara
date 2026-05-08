<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useShipmentsStore } from '@/stores/shipments'
import AuditTrail from '@/components/AuditTrail.vue'
import AddNoteForm from '@/components/AddNoteForm.vue'
import ExceptionBadge from '@/components/ExceptionBadge.vue'
import StatusPill from '@/components/StatusPill.vue'
import { formatDate, formatDateTime } from '@/utils/format'
import type { ExceptionState } from '@/types'

interface Props {
  id: string
}

const props = defineProps<Props>()

const store = useShipmentsStore()
const router = useRouter()

const shipment = computed(() => store.getShipment(props.id))
const selectedExceptionId = ref<string | null>(null)

onMounted(async () => {
  if (store.loadState === 'idle') {
    await store.load()
  }
  // Pick the first non-closed exception, or the first one, by default.
  if (shipment.value && shipment.value.exceptions.length > 0) {
    const open = shipment.value.exceptions.find(
      (e) => e.state !== 'closed' && e.state !== 'resolved'
    )
    selectedExceptionId.value = (open ?? shipment.value.exceptions[0]).id
  }
})

const selectedException = computed(() => {
  if (!shipment.value || !selectedExceptionId.value) return null
  return (
    shipment.value.exceptions.find((e) => e.id === selectedExceptionId.value) ??
    null
  )
})

function selectException(id: string) {
  selectedExceptionId.value = id
}

function handleSubmit(payload: {
  actorName: string
  nextState: ExceptionState
  note: string
}) {
  if (!shipment.value || !selectedException.value) return
  store.addEvent(
    shipment.value.id,
    selectedException.value.id,
    payload.actorName,
    payload.nextState,
    payload.note
  )
}

function back() {
  router.push({ name: 'shipments' })
}
</script>

<template>
  <section v-if="store.loadState === 'loading'" class="space-y-3">
    <div class="skeleton h-6 w-48" />
    <div class="skeleton h-4 w-72" />
    <div class="skeleton h-32 w-full" />
  </section>

  <section v-else-if="!shipment" class="rounded-xl border border-ink-200 bg-white p-8 text-center shadow-sm">
    <h2 class="text-base font-semibold text-ink-900">Shipment not found</h2>
    <p class="mt-1 text-sm text-ink-500">
      It may have been removed or the link is wrong.
    </p>
    <button
      type="button"
      class="mt-4 inline-flex items-center rounded-md bg-ink-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-ink-700"
      @click="back"
    >
      Back to shipments
    </button>
  </section>

  <section v-else>
    <button
      type="button"
      class="group mb-4 inline-flex items-center gap-1 text-sm text-ink-500 transition-colors hover:text-ink-900"
      @click="back"
    >
      <svg
        class="h-4 w-4 transition-transform group-hover:-translate-x-0.5"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M12 5l-5 5 5 5" />
      </svg>
      Back to shipments
    </button>

    <!-- Header card -->
    <div class="rounded-2xl border border-ink-200 bg-white p-5 shadow-sm">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="font-mono text-xl font-semibold tracking-tight text-ink-900">
              {{ shipment.id }}
            </h1>
            <StatusPill :status="shipment.status" />
          </div>
          <p class="mt-1 text-sm text-ink-600">
            {{ shipment.destinationName }} ·
            {{ shipment.destinationCity }}, {{ shipment.destinationRegion }},
            {{ shipment.destinationCountry }}
          </p>
        </div>
        <div class="text-right text-xs text-ink-400">
          <div>Carrier: <span class="text-ink-700">{{ shipment.carrier }}</span></div>
          <div class="mt-0.5">Tracking: <span class="font-mono text-ink-700">{{ shipment.trackingNumber }}</span></div>
          <div class="mt-0.5">Shipped: <span class="text-ink-700">{{ formatDate(shipment.shipDate) }}</span></div>
        </div>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[280px_1fr]">
      <!-- Exception list (sidebar on lg) -->
      <aside class="space-y-3">
        <div class="flex items-baseline justify-between">
          <h2 class="text-sm font-semibold text-ink-900">Exceptions</h2>
          <span class="text-[11px] text-ink-400">
            {{ shipment.exceptions.length }} on this shipment
          </span>
        </div>

        <div
          v-if="shipment.exceptions.length === 0"
          class="rounded-xl border border-dashed border-ink-300 bg-white p-5 text-center text-xs text-ink-500"
        >
          No exceptions on this shipment.
        </div>

        <ul v-else class="space-y-2">
          <li v-for="ex in shipment.exceptions" :key="ex.id">
            <button
              type="button"
              :class="[
                'block w-full rounded-xl border p-3 text-left transition-colors',
                ex.id === selectedExceptionId
                  ? 'border-accent-500 bg-accent-50/40 ring-1 ring-accent-300'
                  : 'border-ink-200 bg-white hover:border-ink-300 hover:bg-ink-50'
              ]"
              @click="selectException(ex.id)"
            >
              <div class="flex items-center justify-between gap-2">
                <ExceptionBadge :type="ex.type" size="sm" />
                <StatusPill :status="ex.state" />
              </div>
              <div class="mt-2 font-mono text-[11px] text-ink-400">
                {{ ex.id }}
              </div>
              <div class="text-[11px] text-ink-500">
                Opened {{ formatDateTime(ex.openedAt) }}
              </div>
              <div class="mt-1 text-[11px] text-ink-400">
                {{ ex.events.length }} event{{ ex.events.length === 1 ? '' : 's' }}
              </div>
            </button>
          </li>
        </ul>
      </aside>

      <!-- Detail panel -->
      <div class="space-y-5">
        <div
          v-if="selectedException"
          class="rounded-2xl border border-ink-200 bg-white p-5 shadow-sm"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 pb-4">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <ExceptionBadge :type="selectedException.type" />
                <StatusPill :status="selectedException.state" />
              </div>
              <div class="mt-1 font-mono text-xs text-ink-500">
                {{ selectedException.id }}
              </div>
            </div>
            <div class="text-right text-xs text-ink-400">
              <div>Severity: <span class="capitalize text-ink-700">{{ selectedException.severity }}</span></div>
              <div class="mt-0.5">Opened {{ formatDateTime(selectedException.openedAt) }}</div>
            </div>
          </div>

          <div class="pt-5">
            <h3 class="text-sm font-semibold text-ink-900">Audit trail</h3>
            <p class="mt-0.5 text-xs text-ink-500">
              Each entry is one state transition with actor, timestamp, and note.
            </p>
            <div class="mt-4">
              <AuditTrail :events="selectedException.events" />
            </div>
          </div>
        </div>

        <AddNoteForm
          v-if="selectedException"
          :current-state="selectedException.state"
          @submit="handleSubmit"
        />
      </div>
    </div>
  </section>
</template>

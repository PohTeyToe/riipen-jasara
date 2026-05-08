<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useShipmentsStore } from '@/stores/shipments'
import { EXCEPTION_TYPES } from '@/data/exceptionTypes'
import ShipmentRow from '@/components/ShipmentRow.vue'
import type { ExceptionType } from '@/types'

const store = useShipmentsStore()
const router = useRouter()
const { filteredShipments, loadState, errorMessage, summary, filterType, searchQuery } =
  storeToRefs(store)

onMounted(() => {
  if (store.loadState === 'idle') {
    store.load()
  }
})

const tableEl = ref<HTMLTableElement | null>(null)

function go(id: string) {
  router.push({ name: 'shipment-detail', params: { id } })
}

function onRowKey(e: KeyboardEvent, id: string, index: number) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    go(id)
    return
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    const rows = tableEl.value?.querySelectorAll<HTMLTableRowElement>('tbody tr')
    if (!rows) return
    const next = e.key === 'ArrowDown' ? index + 1 : index - 1
    if (next >= 0 && next < rows.length) {
      rows[next]?.focus()
    }
  }
}

function clearFilters() {
  store.setFilterType('all')
  store.setSearchQuery('')
}

function setFilter(t: ExceptionType | 'all') {
  store.setFilterType(t)
}

function retry() {
  store.load()
}
</script>

<template>
  <section>
    <div class="flex flex-col gap-1 pb-4">
      <h1 class="text-2xl font-semibold tracking-tight text-ink-900">
        Outbound shipments
      </h1>
      <p class="max-w-2xl text-sm text-ink-500">
        Tag and triage exceptions on outbound parcels. Filter by exception type
        to focus on a specific kind of break.
      </p>
    </div>

    <!-- Summary chips -->
    <div
      v-if="loadState === 'ready'"
      class="grid grid-cols-3 gap-3 pb-5 sm:max-w-xl"
    >
      <div class="rounded-xl border border-ink-200 bg-white p-3 shadow-sm">
        <div class="text-[11px] font-medium uppercase tracking-wide text-ink-400">
          Shipments
        </div>
        <div class="mt-1 text-xl font-semibold tabular-nums text-ink-900">
          {{ summary.total }}
        </div>
      </div>
      <div class="rounded-xl border border-ink-200 bg-white p-3 shadow-sm">
        <div class="text-[11px] font-medium uppercase tracking-wide text-ink-400">
          With exceptions
        </div>
        <div class="mt-1 text-xl font-semibold tabular-nums text-ink-900">
          {{ summary.withExceptions }}
        </div>
      </div>
      <div class="rounded-xl border border-ink-200 bg-white p-3 shadow-sm">
        <div class="text-[11px] font-medium uppercase tracking-wide text-ink-400">
          Open
        </div>
        <div class="mt-1 flex items-baseline gap-1.5">
          <span class="text-xl font-semibold tabular-nums text-ink-900">{{
            summary.openExceptions
          }}</span>
          <span
            v-if="summary.openExceptions > 0"
            class="h-2 w-2 rounded-full bg-rose-500"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>

    <!-- Controls -->
    <div
      class="mb-4 flex flex-col gap-3 rounded-xl border border-ink-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="flex flex-1 items-center gap-2">
        <div class="relative w-full max-w-sm">
          <svg
            class="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          >
            <circle cx="9" cy="9" r="6" />
            <path d="m14 14 3 3" />
          </svg>
          <input
            :value="searchQuery"
            type="search"
            placeholder="Search by id, destination, or city"
            class="block w-full rounded-md border border-ink-200 bg-white py-1.5 pl-8 pr-3 text-sm placeholder:text-ink-400 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-200"
            @input="store.setSearchQuery(($event.target as HTMLInputElement).value)"
          />
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          :class="[
            'rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset transition-colors',
            filterType === 'all'
              ? 'bg-ink-900 text-white ring-ink-900'
              : 'bg-white text-ink-600 ring-ink-200 hover:bg-ink-50'
          ]"
          @click="setFilter('all')"
        >
          All
        </button>
        <button
          v-for="t in EXCEPTION_TYPES"
          :key="t.slug"
          type="button"
          :class="[
            'rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset transition-colors',
            filterType === t.slug
              ? 'bg-ink-900 text-white ring-ink-900'
              : 'bg-white text-ink-600 ring-ink-200 hover:bg-ink-50'
          ]"
          @click="setFilter(t.slug)"
        >
          {{ t.label }}
        </button>
      </div>
    </div>

    <!-- Error -->
    <div
      v-if="loadState === 'error'"
      class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
      role="alert"
    >
      <div class="font-medium">Could not load shipments.</div>
      <div class="mt-1 text-rose-700/80">
        {{ errorMessage ?? 'Something went sideways. Try again.' }}
      </div>
      <button
        type="button"
        class="mt-3 inline-flex items-center rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700/90"
        @click="retry"
      >
        Retry
      </button>
    </div>

    <!-- Loading skeleton -->
    <div
      v-else-if="loadState === 'loading' || loadState === 'idle'"
      class="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-sm"
    >
      <div class="divide-y divide-ink-100">
        <div
          v-for="i in 6"
          :key="i"
          class="flex items-center gap-3 px-5 py-3.5"
        >
          <div class="skeleton h-3 w-20" />
          <div class="skeleton h-3 w-48" />
          <div class="skeleton h-3 w-16" />
          <div class="skeleton ml-auto h-3 w-20" />
        </div>
      </div>
    </div>

    <!-- Empty -->
    <div
      v-else-if="filteredShipments.length === 0"
      class="rounded-xl border border-dashed border-ink-300 bg-white p-10 text-center shadow-sm"
    >
      <div class="mx-auto grid h-10 w-10 place-items-center rounded-full bg-ink-100 text-ink-500">
        <svg
          class="h-5 w-5"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        >
          <path d="M3 6h14M5 10h10M7 14h6" />
        </svg>
      </div>
      <div class="mt-3 text-sm font-medium text-ink-800">
        No shipments matching filter
      </div>
      <p class="mx-auto mt-1 max-w-sm text-xs text-ink-500">
        Loosen the filter or clear the search to see the full list.
      </p>
      <button
        type="button"
        class="mt-4 rounded-md border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 hover:bg-ink-50"
        @click="clearFilters"
      >
        Clear filters
      </button>
    </div>

    <!-- Table -->
    <div
      v-else
      class="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-sm"
    >
      <div class="max-h-[640px] overflow-auto">
        <table ref="tableEl" class="w-full text-left">
          <thead class="sticky top-0 z-10 bg-ink-50 text-[11px] uppercase tracking-wide text-ink-500">
            <tr>
              <th class="py-2.5 pl-5 pr-3 font-medium">Shipment</th>
              <th class="py-2.5 pr-3 font-medium">Destination</th>
              <th class="py-2.5 pr-3 font-medium">Status</th>
              <th class="py-2.5 pr-3 font-medium">Exceptions</th>
              <th class="py-2.5 pr-5 text-right font-medium">Last event</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink-100">
            <ShipmentRow
              v-for="(s, idx) in filteredShipments"
              :key="s.id"
              :shipment="s"
              @click="go(s.id)"
              @keydown="(e: KeyboardEvent) => onRowKey(e, s.id, idx)"
            />
          </tbody>
        </table>
      </div>
      <div class="flex items-center justify-between border-t border-ink-100 bg-white px-5 py-2.5 text-[11px] text-ink-500">
        <span>{{ filteredShipments.length }} shown · {{ summary.total }} total</span>
        <span class="hidden sm:inline">Tip: arrow keys navigate the list, enter opens detail</span>
      </div>
    </div>
  </section>
</template>

import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  ExceptionEvent,
  ExceptionState,
  ExceptionType,
  LoadState,
  Shipment
} from '@/types'
import { MOCK_SHIPMENTS } from '@/data/mockShipments'

const SIMULATED_LOAD_MS = 280

let eventSeq = 99000

function nextEventId(): string {
  eventSeq += 1
  return `EVT-${eventSeq}`
}

export const useShipmentsStore = defineStore('shipments', () => {
  const shipments = ref<Shipment[]>([])
  const loadState = ref<LoadState>('idle')
  const errorMessage = ref<string | null>(null)
  const filterType = ref<ExceptionType | 'all'>('all')
  const searchQuery = ref('')

  function load() {
    loadState.value = 'loading'
    errorMessage.value = null

    // Simulate a small async window so the UI can show its skeleton.
    return new Promise<void>((resolve) => {
      window.setTimeout(() => {
        try {
          shipments.value = JSON.parse(JSON.stringify(MOCK_SHIPMENTS))
          loadState.value = 'ready'
          resolve()
        } catch (err) {
          errorMessage.value =
            err instanceof Error ? err.message : 'Failed to load shipments.'
          loadState.value = 'error'
          resolve()
        }
      }, SIMULATED_LOAD_MS)
    })
  }

  const filteredShipments = computed<Shipment[]>(() => {
    const q = searchQuery.value.trim().toLowerCase()
    return shipments.value.filter((s) => {
      const matchesType =
        filterType.value === 'all' ||
        s.exceptions.some((e) => e.type === filterType.value)
      const matchesQuery =
        q.length === 0 ||
        s.id.toLowerCase().includes(q) ||
        s.destinationName.toLowerCase().includes(q) ||
        s.destinationCity.toLowerCase().includes(q)
      return matchesType && matchesQuery
    })
  })

  const summary = computed(() => {
    const total = shipments.value.length
    const withExceptions = shipments.value.filter(
      (s) => s.exceptions.length > 0
    ).length
    const openExceptions = shipments.value.reduce(
      (acc, s) =>
        acc +
        s.exceptions.filter((e) => e.state !== 'closed' && e.state !== 'resolved')
          .length,
      0
    )
    return { total, withExceptions, openExceptions }
  })

  function getShipment(id: string): Shipment | undefined {
    return shipments.value.find((s) => s.id === id)
  }

  function addEvent(
    shipmentId: string,
    exceptionId: string,
    actorName: string,
    nextState: ExceptionState,
    note: string
  ): ExceptionEvent | null {
    const shipment = shipments.value.find((s) => s.id === shipmentId)
    if (!shipment) return null
    const ex = shipment.exceptions.find((e) => e.id === exceptionId)
    if (!ex) return null

    const evt: ExceptionEvent = {
      id: nextEventId(),
      exceptionId: ex.id,
      timestamp: new Date().toISOString(),
      actorName: actorName.trim(),
      priorState: ex.state,
      nextState,
      note: note.trim()
    }
    ex.events.push(evt)
    ex.state = nextState
    shipment.lastEventAt = evt.timestamp
    return evt
  }

  function setFilterType(t: ExceptionType | 'all') {
    filterType.value = t
  }

  function setSearchQuery(q: string) {
    searchQuery.value = q
  }

  return {
    shipments,
    loadState,
    errorMessage,
    filterType,
    searchQuery,
    filteredShipments,
    summary,
    load,
    getShipment,
    addEvent,
    setFilterType,
    setSearchQuery
  }
})

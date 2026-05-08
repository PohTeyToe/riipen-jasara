<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ExceptionState } from '@/types'

interface Props {
  currentState: ExceptionState
  defaultActor?: string
}

const props = withDefaults(defineProps<Props>(), {
  defaultActor: ''
})

const emit = defineEmits<{
  (e: 'submit', payload: { actorName: string; nextState: ExceptionState; note: string }): void
}>()

const STATES: ExceptionState[] = [
  'open',
  'investigating',
  'resolved',
  'reshipped',
  'refunded',
  'closed'
]

const actorName = ref(props.defaultActor)
const nextState = ref<ExceptionState>(props.currentState)
const note = ref('')
const error = ref<string | null>(null)

const charsLeft = computed(() => 280 - note.value.length)

function handleSubmit() {
  error.value = null
  if (!actorName.value.trim()) {
    error.value = 'Add your name so the audit trail has an actor.'
    return
  }
  if (!note.value.trim()) {
    error.value = 'Write a short note. The audit trail needs context.'
    return
  }
  if (note.value.length > 280) {
    error.value = 'Keep it under 280 characters.'
    return
  }
  emit('submit', {
    actorName: actorName.value,
    nextState: nextState.value,
    note: note.value
  })
  note.value = ''
}
</script>

<template>
  <form
    class="rounded-xl border border-ink-200 bg-white p-4 shadow-sm"
    @submit.prevent="handleSubmit"
  >
    <h3 class="text-sm font-semibold text-ink-900">Add a note</h3>
    <p class="mt-0.5 text-xs text-ink-500">
      Writes a new event to the audit trail and updates exception state.
    </p>

    <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label class="block">
        <span class="text-xs font-medium text-ink-600">Actor</span>
        <input
          v-model="actorName"
          type="text"
          autocomplete="name"
          placeholder="e.g. Maya Tremblay"
          class="mt-1 block w-full rounded-md border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-200"
        />
      </label>

      <label class="block">
        <span class="text-xs font-medium text-ink-600">Move to state</span>
        <select
          v-model="nextState"
          class="mt-1 block w-full rounded-md border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-200"
        >
          <option v-for="s in STATES" :key="s" :value="s">{{ s }}</option>
        </select>
      </label>
    </div>

    <label class="mt-3 block">
      <span class="text-xs font-medium text-ink-600">Note</span>
      <textarea
        v-model="note"
        rows="3"
        maxlength="280"
        placeholder="Short, factual. What did you do, what did you find."
        class="mt-1 block w-full resize-y rounded-md border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-200"
      />
      <div class="mt-1 flex items-center justify-between">
        <p
          v-if="error"
          class="text-xs text-rose-700"
          role="alert"
        >
          {{ error }}
        </p>
        <p v-else class="text-xs text-ink-400">
          Visible on the audit trail. Keep it tight.
        </p>
        <span class="text-[11px] tabular-nums text-ink-400">
          {{ charsLeft }} chars left
        </span>
      </div>
    </label>

    <div class="mt-4 flex justify-end">
      <button
        type="submit"
        class="inline-flex items-center gap-1.5 rounded-md bg-accent-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-accent-700 focus-visible:ring-2 focus-visible:ring-accent-300"
      >
        Add to audit trail
      </button>
    </div>
  </form>
</template>

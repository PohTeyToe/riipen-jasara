<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

interface Props {
  open: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{ (e: 'close'): void }>()

const dialog = ref<HTMLDivElement | null>(null)

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

watch(
  () => props.open,
  (v) => {
    if (v) {
      // Lock background scroll while modal is open.
      document.documentElement.style.overflow = 'hidden'
    } else {
      document.documentElement.style.overflow = ''
    }
  }
)
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="open"
        class="fixed inset-0 z-50 grid place-items-center bg-ink-900/40 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        @click.self="emit('close')"
      >
        <div
          ref="dialog"
          class="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
        >
          <div class="flex items-start justify-between border-b border-ink-100 px-5 py-4">
            <div>
              <h2 id="about-title" class="text-base font-semibold text-ink-900">
                About this concept
              </h2>
              <p class="mt-0.5 text-xs text-ink-500">
                What this is and what it isn't.
              </p>
            </div>
            <button
              type="button"
              class="rounded-md p-1 text-ink-400 transition-colors hover:bg-ink-50 hover:text-ink-700"
              aria-label="Close"
              @click="emit('close')"
            >
              <svg
                class="h-5 w-5"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
              >
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </div>
          <div class="space-y-3 px-5 py-5 text-sm leading-relaxed text-ink-700">
            <p>
              Concept-level mock built solo as a Riipen application artifact. Mock
              data only, not derived from any internal source. Not affiliated with
              PrepBusiness or Jasara Technology. UI styling is generic-shaped, not
              a clone of their product.
            </p>
            <p>
              Two screens: a shipments list with filterable exceptions, and a
              shipment detail with a vertical audit trail and an add-note flow.
              The taxonomy is short, damaged, mislabeled, carrier-rejected, and
              address-issue. The data model is documented in
              <span class="font-mono text-ink-900">BRIEF.md</span> alongside this
              demo, including a REST sketch and a rollout note about backfill on
              historical shipments.
            </p>
            <p class="text-xs text-ink-500">
              Stack: Vue 3, TypeScript, Vite, Tailwind v4, Pinia, Vue Router.
            </p>
          </div>
          <div class="flex justify-end gap-2 border-t border-ink-100 bg-ink-50 px-5 py-3">
            <button
              type="button"
              class="rounded-md bg-ink-900 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-ink-700"
              @click="emit('close')"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 160ms ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

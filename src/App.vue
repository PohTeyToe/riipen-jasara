<script setup lang="ts">
import { ref } from 'vue'
import AboutDialog from './components/AboutDialog.vue'

const aboutOpen = ref(false)
</script>

<template>
  <div class="min-h-screen bg-ink-50 text-ink-800">
    <header class="border-b border-ink-200 bg-white">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <RouterLink
          to="/"
          class="group flex items-center gap-2.5 outline-none"
        >
          <span
            class="grid h-8 w-8 place-items-center rounded-lg bg-ink-900 text-white shadow-sm transition-transform group-hover:-rotate-3"
          >
            <svg
              class="h-4 w-4"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M3 7.5L10 4l7 3.5" />
              <path d="M3 7.5v6L10 17l7-3.5v-6" />
              <path d="M10 11v6" />
            </svg>
          </span>
          <div class="leading-tight">
            <div class="text-sm font-semibold tracking-tight text-ink-900">
              Outbound Exceptions
            </div>
            <div class="text-[11px] text-ink-400">
              Concept demo · Riipen application artifact
            </div>
          </div>
        </RouterLink>

        <nav class="flex items-center gap-2 text-sm">
          <button
            type="button"
            class="rounded-md px-2.5 py-1 text-ink-500 transition-colors hover:bg-ink-50 hover:text-ink-800"
            @click="aboutOpen = true"
          >
            About this concept
          </button>
        </nav>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-5 py-8">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <footer class="mx-auto max-w-7xl px-5 pb-10 pt-2">
      <div class="border-t border-ink-200 pt-5 text-xs leading-relaxed text-ink-400">
        <p>
          Concept-level mock built solo as a Riipen application artifact. Mock
          data only, not derived from any internal source. Not affiliated with
          PrepBusiness or Jasara Technology. UI styling is generic-shaped, not a
          clone of their product.
        </p>
        <p class="mt-2">
          <button
            type="button"
            class="text-ink-500 underline-offset-2 hover:text-ink-800 hover:underline"
            @click="aboutOpen = true"
          >
            About this concept
          </button>
          <span class="mx-2 text-ink-300">·</span>
          <span>Vue 3 · TypeScript · Tailwind v4 · Pinia</span>
        </p>
      </div>
    </footer>

    <AboutDialog :open="aboutOpen" @close="aboutOpen = false" />
  </div>
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition: opacity 180ms ease, transform 180ms ease;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.page-leave-to {
  opacity: 0;
}
</style>

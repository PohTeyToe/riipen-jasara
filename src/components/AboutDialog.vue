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
        class="dialog-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        @click.self="emit('close')"
      >
        <div ref="dialog" class="dialog-card">
          <div class="dialog-header">
            <div>
              <h2 id="about-title" class="dialog-title">
                About <span class="mono">&lt;concept /&gt;</span>
              </h2>
              <p class="dialog-eyebrow">What this is and what it isn't.</p>
            </div>
            <button
              type="button"
              class="dialog-close"
              aria-label="Close"
              @click="emit('close')"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </div>

          <div class="dialog-body">
            <p>
              <span class="mono">&lt;concept /&gt;</span> is a concept-level
              mock. Mock data only. Not derived from any internal source.
              Not affiliated with PrepBusiness or Jasara.
            </p>
            <p>
              The default exhibit loads the
              <a
                class="mono mono-link"
                href="https://github.com/jasara/php-amzn-selling-partner-api/pull/100"
                target="_blank"
                rel="noopener noreferrer"
              >PR #100</a>
              case from
              <span class="mono">php-amzn-selling-partner-api</span>
              v0.11.3: Amazon's
              <span class="mono">listInboundPlanBoxes</span> returns
              <span class="mono">box_id: null</span> with
              <span class="mono">externalContainerIdentifier</span> set, and
              the box has to reconcile through the compound key.
            </p>
            <p>
              One screen, one shipment, two data streams converging on one
              decision: our prep record on the left, the Amazon
              <span class="mono">listInboundPlanBoxes</span> payload on the
              right, a divergence column in the middle, and a single mono
              audit row at the bottom. Click
              <span class="mono">Load another exception</span> in the header
              to cycle through the three preset divergence shapes.
            </p>
            <p class="dialog-credit">
              Built by Abdallah Safi for Riipen FuturePath Spring 2026.
            </p>
            <p class="dialog-meta">
              <span class="mono">v0.6.0</span>
              <span aria-hidden="true">·</span>
              Stack: Vue 3 · TypeScript · Vite · Tailwind v4
            </p>
          </div>

          <div class="dialog-footer">
            <button type="button" class="dialog-ok" @click="emit('close')">
              Got it
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(10, 12, 17, 0.62);
}

.dialog-card {
  width: 100%;
  max-width: 520px;
  background: var(--warm-card-bg);
  border: 1px solid var(--warm-card-border);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5);
  font-family: var(--font-body);
}

.dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--warm-inset-divider);
}

.dialog-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  letter-spacing: -0.005em;
  color: var(--t1);
}
.dialog-title .mono {
  font-family: var(--font-mono);
  font-weight: 500;
  color: var(--t2);
}

.dialog-eyebrow {
  margin: 4px 0 0;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.005em;
  color: var(--t3);
}

.dialog-close {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  margin: -4px -4px 0 0;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
  color: var(--t3);
  cursor: pointer;
  transition: color var(--dur-1) var(--ease-in), border-color var(--dur-1) var(--ease-in);
}
.dialog-close:hover {
  color: var(--t1);
  border-color: var(--warm-card-border-hover);
}

.dialog-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 20px;
  font-size: 13px;
  line-height: 20px;
  color: var(--t2);
}
.dialog-body p {
  margin: 0;
}
.dialog-body .mono {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--t1);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}
.dialog-body .mono-link {
  color: var(--accent-teal-soft);
  text-decoration: none;
  border-bottom: 1px solid rgba(22, 166, 121, 0.32);
  padding-bottom: 1px;
  transition: color var(--dur-1) var(--ease-in),
    border-color var(--dur-1) var(--ease-in);
}
.dialog-body .mono-link:hover {
  color: var(--accent-teal-soft);
  border-bottom-color: var(--accent-teal-soft);
}
.dialog-body .mono-link:focus-visible {
  outline: var(--focus-ring);
  outline-offset: 2px;
  border-radius: 2px;
}
.dialog-credit {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.005em;
  color: var(--t3);
}
.dialog-meta {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.005em;
  color: var(--t3);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv02', 'cv03';
}
.dialog-meta .mono {
  font-size: 11px;
  color: var(--t2);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.012);
  border-top: 1px solid var(--warm-inset-divider);
}

.dialog-ok {
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  color: var(--t1);
  background: var(--warm-card-bg);
  border: 1px solid var(--warm-card-border-hover);
  border-radius: 4px;
  padding: 6px 14px;
  cursor: pointer;
  transition: border-color var(--dur-1) var(--ease-in), color var(--dur-1) var(--ease-in);
}
.dialog-ok:hover {
  color: var(--accent-teal-soft);
  border-color: rgba(22, 166, 121, 0.5);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--dur-3) var(--ease-in);
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

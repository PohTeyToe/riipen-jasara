import { createApp } from 'vue'

// Self-hosted typefaces via @fontsource (DESIGN.md §11). Specific weights only
// to keep payload tight: Inter 400/500/600 (body), Inter Variable wght axis
// (display surrogate — `@fontsource/inter-display` does not exist on npm),
// JetBrains Mono 400/500. Self-hosted = no FOUT on the Phase 4 typewriter.
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'

import App from './App.vue'

import './style.css'

const app = createApp(App)
app.mount('#app')

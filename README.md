# Reconcile Theater: Concept Demo

A two-pane operator console for reconciling a 3PL prep record against Amazon's `listInboundPlanBoxes` payload. Vue 3 + TypeScript. Built solo as a Riipen application artifact for the FuturePath Spring 2026 cohort.

> Concept-level mock. Mock data only, not derived from any internal source. Not affiliated with PrepBusiness or Jasara Technology.

## What's on screen

One shipment. Two data streams. Our prep record sits on the warm-graphite half; Amazon's SP-API response sits on the cool-graphite half; a divergence column in the middle reconciles three fields (`box_id`, `quantity`, `box_weight`); a single mono audit row writes the receipt at the bottom; a webhook drawer slides up to show the delivery log.

The default exhibit loads the [PR #100](https://github.com/jasara/php-amzn-selling-partner-api/pull/100) case from `jasara/php-amzn-selling-partner-api` v0.11.3: Amazon returns `box_id: null` with `externalContainerIdentifier` set, and the box has to reconcile through a compound key. Click `Load another exception` in the header to cycle to the short-pick or carrier-weight-rejected exhibit.

## Run locally

```
npm install
npm run dev
```

Vite serves at `http://localhost:5173/`.

## Build

```
npm run build
```

Outputs to `dist/`. The build runs `vue-tsc --noEmit` first, so a TypeScript error fails the build.

## Stack

| | |
|-|-|
| Framework | Vue 3 (Composition API, `<script setup>`) |
| Language | TypeScript (strict) |
| Build tool | Vite 6 |
| Styling | Tailwind CSS v4 (theme tokens in `src/style.css`) |

## Mock data

Every shipment id, FNSKU, ULID, signature, and merchant id is invented for the demo. No PII. Wire shapes (SP-API field names, webhook header set, ULID format) are accurate so operators familiar with the surface recognize it.

## Back to portfolio

[../README.md](../README.md)

# Outbound Exception Tagging: Concept Demo

A two-screen Vue 3 + TypeScript concept for tagging exceptions on outbound 3PL shipments. Built solo as a Riipen application artifact for the FuturePath Spring 2026 cohort.

> Concept-level mock built solo as a Riipen application artifact. Mock data only, not derived from any internal source. Not affiliated with PrepBusiness or Jasara Technology. UI styling is generic-shaped, not a clone of their product.

## What's in the box

- **Shipments list**: sortable table, sticky header, filter chips for the five exception types, empty/loading/error states, keyboard navigation.
- **Shipment detail**: exceptions sidebar with severity badges, vertical audit trail (actor + timestamp + state transition + note), inline add-note form that mutates Pinia state.
- **Five-type taxonomy**: `short`, `damaged`, `mislabeled`, `carrier_rejected`, `address_issue`, each with severity.
- **Mock data**: 32 shipments, ~half with one or more exceptions, ~80 audit events total. Realistic destinations, carriers, and actor names.
- **Brief**: full data model, REST sketch, test cases, and a backfill rollout note in [BRIEF.md](./BRIEF.md).

## Run locally

```
npm install
npm run dev
```

Vite serves at the URL it prints, usually `http://localhost:5173/`.

## Build

```
npm run build
```

Outputs to `dist/`. The build runs `vue-tsc --noEmit` first, so a TypeScript error fails the build.

## Deploy (Vercel)

The `vercel.json` is preconfigured for Vite + SPA history fallback. Deployment is handled outside of this build session.

```
# from inside this folder
vercel --prod --yes --scope <scope> --project riipen-jasara
```

The intended public URL is `riipen-jasara.vercel.app`.

## Stack

| | |
|-|-|
| Framework | Vue 3 (Composition API, `<script setup>`) |
| Language | TypeScript (strict) |
| Build tool | Vite 6 |
| Styling | Tailwind CSS v4 (Vite plugin, no `tailwind.config.ts` needed; theme tokens live in `src/style.css`) |
| Routing | Vue Router 4 |
| State | Pinia 2 |

## File map

```
demos/jasara/
  package.json
  tsconfig*.json
  vite.config.ts
  vercel.json
  index.html
  README.md
  BRIEF.md
  src/
    main.ts
    App.vue
    style.css
    router/index.ts
    stores/shipments.ts
    views/
      ShipmentsList.vue
      ShipmentDetail.vue
    components/
      ShipmentRow.vue
      ExceptionBadge.vue
      StatusPill.vue
      AuditTrail.vue
      AddNoteForm.vue
      AboutDialog.vue
    data/
      exceptionTypes.ts
      mockShipments.ts
    types/
      index.ts
    utils/
      format.ts
```

## Mock data sources

Every shipment, address, name, and event note is invented for the demo. None of it is scraped, copied, or derived from any internal source. Reuse freely; expect zero PII.

## Confirmation against the action brief

Matches the locked spec at `../../claude/action_briefs/01_prepbusiness_jasara_action_brief.md` section 5:
- Vue 3 + TypeScript SPA. Two routes: list and detail.
- Five-type exception taxonomy with severity.
- Audit trail with timestamp, actor, prior/next state, free-text note.
- Add-note flow that writes a new event and updates state.
- Mock data file with 32 shipments, mixed clean and exception-bearing, plausible names and addresses.
- Brief alongside the demo with data model, REST sketch, test cases, and a rollout note on historical backfill.

## Back to portfolio

[../README.md](../README.md)

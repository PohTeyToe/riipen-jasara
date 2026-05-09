# Reconcile Theater: Brief

> Concept-level mock built solo as a Riipen application artifact. Mock data only, not derived from any internal source. Not affiliated with PrepBusiness or Jasara Technology. Endpoint shapes and field lists are inferences from public domain reading, not their schema.

## What this is

A 90-second operator flow for reconciling a single 3PL shipment against Amazon's `listInboundPlanBoxes` SP-API response. Two materially different surfaces (warm-graphite local prep record, cool-graphite Amazon payload) converge on three field-level divergences. The operator picks a resolution rule per field, the audit row writes one mono line, and a webhook drawer slides up to show the delivery log.

## What this isn't

A dashboard. A list view. A multi-screen CRUD app. A general-purpose reconcile tool. A product. There is no nav, no sidebar, no tabs, no KPI cards, no light mode, no settings. One screen, one shipment, one decision per field.

## The PR #100 anchor

The default exhibit loads the case Jasara fixed in [`jasara/php-amzn-selling-partner-api` PR #100](https://github.com/jasara/php-amzn-selling-partner-api/pull/100) (v0.11.3, 2026-03-24): Amazon's `listInboundPlanBoxes` can return `box_id: null` while populating `externalContainerIdentifier`. The compound-key resolution chip cites this PR inline; clicking through opens the diff on GitHub. Two other exhibits (short pick on quantity, FedEx weight rejection) round out the cycler.

## Non-goals

- **No backfill story.** The brief from the original 2-screen-CRUD demo asked for a backfill rollout note. This demo is a single reconcile surface; backfill is out of scope.
- **No add-note form, no Pinia store, no router.** State lives in three composables (`phaseClock`, `provenance`, `resolutions`). Cycling is a synchronous swap, not a route change.
- **No mobile design.** 768 viewport is supported as a degraded single-column flow so the URL doesn't look broken on a tablet, not as a primary surface.

## Architecture

Single Vue route. Eight components: `App.vue`, `ShipmentHeader.vue`, `LeftRecordCard.vue`, `DiffColumn.vue`, `RightAmazonPayloadCard.vue`, `ResolutionPanel.vue`, `AuditRow.vue`, `WebhookDrawer.vue`, plus `ConnectorOverlay.vue` for the bezier provenance lines and `AboutDialog.vue` for the disclaimer modal. Three composables drive shared state. Three exhibits in `src/data/exhibits.ts`; nine webhook events (3 per exhibit) in `src/data/webhookEvents.ts`. No external state library, no animation library, no CSS-in-JS.

## Test cases

| # | input | expected |
|-|-|-|
| 1 | page load at 1440 | header strip lands; right-card body typewriter writes JSON over 1s; three diff rows materialize 80ms-staggered |
| 2 | click `box_id` row, click `compound key` chip | row's left edge turns teal at 1.5px, ours+theirs values render at t1/600 weight, glyph swaps from `~` to `=` |
| 3 | resolve all three rows | `RESOLUTION_SETTLE_MS` tick later, audit row writes one line over 1s, webhook drawer slides up after `AUDIT_TO_DRAWER_MS` |
| 4 | click `Load another exception` mid-typewriter | pill is dimmed at 0.55 opacity, click is a no-op (verified `disabled` attribute) |
| 5 | hover a manifest cell, then a JSON line for the same field | bezier connector lines render dashed teal both directions; reduced-motion suppresses the connectors and uses cell highlight only |
| 6 | open the page with `prefers-reduced-motion: reduce` | full content lands in ~1s, no typewriter, no stagger, no slide-in; cycler still works as a synchronous swap |

## Audit row receipt

The audit row's ULID and timestamp come from the active exhibit's `shipment.exception.reconciled` event in `webhookEvents.ts`. The audit row IS that event materializing in the operator's view, so they share `evt_*` and `createdAt`. Clicking the audit row post-flow re-opens the webhook drawer.

## Wire-shape constraints

ULIDs follow Crockford base32 (26 chars). Signatures are `t=<unix-ts>,v1=<hex64>` shaped (mock hex, not real SHA-256). UUIDs are deterministic v4-shaped. SP-API field names match the public docs. None of this is computed from real cryptography; it's just shaped honestly enough that an operator familiar with webhook delivery infra recognizes the surface. The about-this-demo modal carries the "concept-level mock" disclaimer.

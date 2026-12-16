# QR Helper — product & engineering case study

[Back to project](../README.md) · [Architecture](architecture.md) · [Engineering decisions](engineering-decisions.md)

## Context and role

In January 2022, an acquaintance and I discussed a commercial idea for QR-enabled physical products. Russia's full-scale invasion of Ukraine interrupted those plans before development began. I later returned to the idea and developed it independently using AI-assisted engineering, from the first implementation onward. The result is a functional demo, not a commissioned production deployment or a classroom exercise.

My role spans product direction, frontend and full-stack integration, architecture choices, implementation priorities, and acceptance. AI agents assist with implementation and technical review; the engineering workflow remains human-directed. The evidence below describes the repository, not an unsupported claim of commercial adoption or individual manual authorship of every line.

## Problem

A business owner wants a concrete outcome: more reviews, guest Wi-Fi access, an accessible menu, or easier contact. A QR-type catalog forces the owner to translate that outcome into a technical format and then choose a physical product. V2 treats the customer action and the placement of the physical product as first-class decisions.

## Product evolution

| Original MVP | Product V2 |
| --- | --- |
| QR type first | Business goal first |
| Technical catalog | Goal-specific interaction and format |
| Sticker-centric presentation | Signs, stands, cards, stickers and other physical concepts |
| Technical options dominate | Visitor-facing printed copy and live artwork preview |

Compare the historical [master](https://github.com/NadyaHristuk/qr-helper/tree/master) and [product-redesign-v2](https://github.com/NadyaHristuk/qr-helper/tree/product-redesign-v2) branches. They have different backend histories; this is a product comparison, not a controlled experiment.

### Concrete user journey

A café owner chooses reviews → Google → a stand/sign → provides a published review URL → adjusts artwork, size and quantity → reviews the cart → submits a demo order. An administrator can review the persisted order and update its operational status. An admin-managed Dynamic QR can instead supply a stable URL whose destination is editable after printing.

![Goal-oriented storefront](qa/homepage-narrative/after/home-en-1440x900.png)

![Configurator](qa/v2-polish/after/editor-en-1440x900.png)

### Visual iteration within V2

| Earlier V2 homepage | Later V2 homepage |
| --- | --- |
| ![Earlier V2](qa/homepage-narrative/before/home-en-1440x900.png) | ![Later V2](qa/homepage-narrative/after/home-en-1440x900.png) |

These matching captures show **within-V2** iteration, not the original MVP. The later version clarifies narrative hierarchy and navigation, integrates a café product visual and retains responsive layout. See [capture evidence](qa/homepage-narrative/README.md).

## Engineering challenges

- **Reuse rather than duplicate:** new menu, booking, location and document goals map to the existing URL payload engine, keeping the API contract stable. Optional goal metadata is retained in local cart presentation and intentionally omitted from the API.
- **Physical/digital boundary:** represent product format, artwork, quantity and size separately. Do not claim manufacturing accuracy or scan certification without measured specifications.
- **Dynamic QR:** isolate a stable public slug from an editable destination; validate HTTPS destinations, prevent known self-redirect loops and return uncached responses.
- **Operational boundary:** protect order listing and management, validate requests, and retain the existing order lifecycle.
- **Localization and responsive UX:** preserve UA/EN routes, meaningful labels, mobile navigation and screen-size checks.

[Decision log](engineering-decisions.md) · [V2 implementation details](product-redesign-v2.md)

## Verification and evidence

| Evidence | What it supports |
| --- | --- |
| [Pre-demo hardening QA](qa-hardening.md) | Earlier real database order lifecycle, access checks and validation |
| [34 regression checks](product-redesign-v2.md#verification) | Payload, Dynamic QR and presentation logic |
| [198 page/locale/viewport combinations](qa/v2-polish/verification-summary.json) | Later browser-emulation pass, zero recorded runtime exceptions or error-level logs |
| [Homepage QA](qa/homepage-narrative/README.md) | 22 locale/viewport combinations and responsive narrative checks |
| [Baseline main CI](https://github.com/NadyaHristuk/qr-helper/actions/runs/49285498504) | Typecheck, regression tests and build passed; dependency audit failed |

The 198-combination pass used a mocked checkout with no database writes. Physical devices, Safari, production print samples, conversion improvements and commercial adoption are not established by these tests.

## AI-assisted engineering

The workflow is scope → constraints → small implementation increments → code/diff review → automated and browser checks → acceptance. Historical branches and QA records make the evolution inspectable. AI assistance is not a substitute for understanding the architecture or verifying results. Dependency remediation is a separate release gate, not evidence of a clean audit today.

## What remains

Commercial payment and carrier integrations, production artwork export and physical scan testing, stronger admin identity/rate limiting, customer ownership of Dynamic QR, analytics and monitoring. See [roadmap](product-roadmap.md). The current outcome is a functional engineering demo with explicit boundaries, not a claim of commercial readiness.

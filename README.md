# QR Helper

**Full-stack product configurator for QR-powered customer interactions in small businesses.**

[English](README.md) · [Українська](README.uk.md) · [Product & engineering case study](docs/case-study.md) · [Architecture](docs/architecture.md)

![Next.js](https://img.shields.io/badge/Next.js-15-000000) ![React](https://img.shields.io/badge/React-19-087EA4) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1) ![Prisma](https://img.shields.io/badge/Prisma-2D3748)

![English storefront — desktop QA capture](docs/qa/homepage-narrative/after/home-en-1440x900.png)

**Status:** functional V2 demo / pre-commercial product. [Configured demo address](https://qr-helper-two.vercel.app) (the deployed revision may differ from this branch). Please use fictional data when testing; online payments are not connected.

## Why this product exists

A café wants more Google reviews, a salon wants easier booking, and a shop wants customers to find its contacts. They need a physical tool that makes the next customer action obvious, not a lesson in QR formats.

QR Helper grew out of a real business idea proposed by an acquaintance. We sketched the initial screens, user flows and product logic on paper. I then developed those concepts into a functional web application using ChatGPT and Claude Code as complementary engineering assistants. The project addresses a real business need rather than being a portfolio exercise. It has not yet been commercially launched.

## My role

I own the product direction, user journeys, architecture choices, implementation priorities and acceptance criteria. From the first implementation, the project has used AI-assisted engineering for implementation, refactoring, debugging and QA, with human-controlled decisions and review.

The repository demonstrates frontend and full-stack integration, product thinking, backward-compatible evolution, localization, security boundaries and quality assurance. See the [case study](docs/case-study.md) for concrete decisions and their evidence.

## What you can do

| Storefront | Operations |
| --- | --- |
| Choose a goal: reviews, Wi-Fi, menu, contacts, social profiles, directions, booking or documents | Review persisted orders and production details |
| Select the customer action and physical format | Search and filter orders, update fulfilment status |
| Configure QR content, artwork, colors, shape, size and quantity with a live preview | Create, edit, activate and deactivate admin-managed Dynamic QR links |
| Review a multi-item cart and submit a demo order | Keep a printed QR URL stable while changing its destination |

The interface supports Ukrainian and English, with localized routes and responsive layouts. Menu, booking and document solutions use existing published URLs; they do not include their own hosting or booking system.

## Product in action

| Desktop configurator | Order review |
| --- | --- |
| ![English editor](docs/qa/v2-polish/after/editor-en-1440x900.png) | ![Ukrainian cart](docs/qa/v2-polish/after/cart-ua-1440x900.png) |

| Mobile storefront | Mobile configurator |
| --- | --- |
| <img src="docs/qa/homepage-narrative/after/home-ua-390x844.png" alt="Mobile homepage" width="240"> | <img src="docs/qa/v2-polish/after/editor-ua-390x844.png" alt="Mobile editor" width="240"> |

These are committed browser QA captures from different V2 iterations, not a claim that the current deployed site is identical. [Screenshot gallery](docs/screenshots/README.md).

## From technology-first to customer-first

**V1:** QR type → configuration → order.

**V2:** business goal → customer action → physical format → design → cart → order.

The redesign reuses the existing payload engine and order contract rather than rebuilding the backend for each use case. Historical branches preserve the original MVP (`master`), hardening work (`pre-demo-hardening`) and redesign (`product-redesign-v2`). [Read the design rationale](docs/engineering-decisions.md).

## Engineering at a glance

| Layer | Implementation |
| --- | --- |
| Web | Next.js App Router, React, TypeScript, Tailwind CSS |
| Localization | next-intl; `/ua` and `/en` |
| Domain logic | QR payload builders, product catalog, cart mapping and contrast heuristic |
| Server | Next.js route handlers; Zod validation (React Hook Form on the client) |
| Persistence | PostgreSQL / Prisma; orders and independent Dynamic QR records |
| Delivery | Vercel, GitHub Actions, npm lockfile |

A stable Dynamic QR URL resolves through `/q/:slug` to the current HTTPS destination. The admin can change it without reprinting the physical product. Customer self-service and scan analytics are not implemented.

[System architecture and request flows](docs/architecture.md) · [Dynamic QR design](docs/dynamic-qr-proposal.md)

## Quality and security

- [Security PR #2](https://github.com/NadyaHristuk/qr-helper/pull/2) was merged after [CI #17](https://github.com/NadyaHristuk/qr-helper/actions/runs/49740863937) passed type checking, regression tests, production build, and Prisma schema validation and CRUD smoke tests for orders and Dynamic QR records against isolated PostgreSQL 16. The dependency audit passed the high-severity threshold; one moderate semver advisory (GHSA-rfgr-cjwv-66j6) remained on 16 December 2026.
- Documented V2 QA includes 34 regression checks and a later 198-combination browser-emulation pass (nine pages, 22 locale/viewport cases), with no recorded runtime exceptions or error-level logs in that pass.
- Public order creation is separated from admin-only order listing; request bodies are bounded before parsing, QR payloads validated, admin mutations origin-checked, and QR responses not publicly cached.
- Admin authentication is a shared-password demo session, not a multi-tenant identity system. Dynamic QR destinations are validated and redirects fail closed.

See [QA evidence](docs/qa/v2-polish/README.md), [verification summary](docs/qa/v2-polish/verification-summary.json) and [security findings](docs/qa-hardening.md). Browser emulation is not physical-device testing; checkout fixture tests did not write to the database. Database smoke tests do not constitute end-to-end checkout testing or production database verification. A passing audit threshold does not imply zero vulnerabilities.

## Run locally

Use Node.js 22, npm and a **separate development PostgreSQL database**.

```bash
npm ci
cp .env.example .env
# Set DATABASE_URL, ADMIN_PASSWORD and APP_URL in .env
npm run db:push
npm run dev
```

Open `http://localhost:3000/ua` or `/en`; the admin is at `/<locale>/admin`.

```bash
npm run check
npm audit --audit-level=high
```

[Environment, database and deployment instructions](docs/deployment.md).

## Current boundaries and next steps

The checkout uses a 1 UAH demo price and does not process payments. Delivery integration, print-ready export and manufacturing specifications are pending. NFC is disabled; QR contrast is a screen-based heuristic, not scan or print certification. Customer accounts, Dynamic QR ownership, analytics, rate limiting and operational monitoring remain future work.

[Product roadmap](docs/product-roadmap.md) · [Engineering decisions](docs/engineering-decisions.md)

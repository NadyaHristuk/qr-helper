# Engineering decisions

[Back to project](../README.md) · [Architecture](architecture.md) · [Case study](case-study.md)

This decision log is a retrospective interpretation of the implemented design and existing project records, not a claim that formal ADRs were written at the time of every change.

| Decision | Rationale | Trade-off / next step |
| --- | --- | --- |
| Next.js App Router for UI and API | One React/TypeScript codebase and deployable unit; localized public routes | Separate services only if operational needs justify them |
| Goal-first V2 journey | Let a business choose the customer outcome before QR format | Validate comprehension with actual users; no conversion claims yet |
| Shared QR payload engine | Reuse URL, Wi-Fi, vCard and other existing capabilities | New menu/document/booking features depend on externally published links |
| Preserve the order contract | Local goal metadata changes presentation without breaking the existing API | Consider explicit business-goal persistence if reporting requires it |
| LocalStorage cart | Simple anonymous multi-item workflow | Device-local, no account synchronization; QR payloads may be sensitive |
| Order item JSON snapshots | Preserve submitted design and production configuration | Weaker relational querying and integrity than normalized line items |
| Independent Dynamic QR records | Stable printed URL with editable HTTPS destination; no reprinting | Requires durable domain, abuse controls and ownership model before self-service |
| Shared admin password | Minimal operational access for a demo | No per-user roles, revocation or login throttling; replace before broader use |
| Body limit + validation | Bound input before parsing, reject invalid payloads and unsafe destinations | Mitigations do not remove dependency advisories; continue dependency remediation |
| Screen-contrast heuristic | Give actionable feedback without pretending to certify print quality | Need quiet-zone, module dimensions, material and real scan tests |
| Explicit unavailable concepts | No claim of NFC, online payment, analytics or shipping integration | More product work needed; avoid misleading demos |
| CI + retained QA artifacts | Repeatable evidence and inspectable development history | Browser emulation is not device coverage; automate more API/integration tests |

## AI-assisted development

AI agents assist with implementation, refactoring, testing and documentation. Human-controlled product constraints, architectural decisions, review and acceptance are central. Relevant evidence is in historical branches, automated checks, and [QA records](qa/v2-polish/README.md). Security fixes are isolated in a separate branch so the demo baseline remains inspectable.

## Further reading

- [V2 design and QA](product-redesign-v2.md)
- [Dynamic QR design](dynamic-qr-proposal.md)
- [Pre-demo hardening and remaining findings](qa-hardening.md)
- [Product roadmap](product-roadmap.md)

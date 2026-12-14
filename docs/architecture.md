# System architecture

[Back to project](../README.md) · [Decision log](engineering-decisions.md)

QR Helper is a modular Next.js application with storefront and route handlers in one deployable codebase. PostgreSQL persists orders and admin-managed Dynamic QR records. The following diagrams describe the implemented V2 code, not a proposed microservice system.

```mermaid
flowchart TB
    C["Customer browser"] --> UI["Localized storefront /ua or /en"]
    A["Administrator browser"] --> ADM["Admin dashboard"]
    UI --> EDIT["Solution chooser and editor"]
    EDIT --> CART["Browser cart / localStorage"]
    EDIT --> QR["POST /api/qr"]
    CART --> ORD["POST /api/orders"]
    ADM --> SESSION["Admin session"]
    ADM --> OPS["Protected admin APIs"]
    QR --> VALID["Payload validation and QR generation"]
    ORD --> VALID
    ORD --> DB["Prisma / PostgreSQL"]
    OPS --> DB
    SESSION --> COOKIE["HttpOnly session cookie"]
    SCAN["Printed QR scan"] --> RED["GET /q/:slug"]
    RED --> DB
    RED --> DEST["Validated HTTPS destination"]
```

## Code map

| Location | Responsibility |
| --- | --- |
| `app/[locale]/` | Storefront, localized routes, solution and sticker pages, cart and admin |
| `components/product/` | Goal/format selection and product presentation |
| `components/StickerEditor.tsx`, `StickerDesign.tsx` | Artwork configuration and SVG preview |
| `components/OrderCart.tsx`, `lib/stickers/cart.ts` | Cart persistence, form and API mapping |
| `lib/qr/payloads.ts` | QR payload construction and validation |
| `lib/products/` | Business goals, presentation summaries, contrast heuristic |
| `app/api/`, `lib/request-json.ts` | Route handlers and bounded request parsing |
| `lib/admin-auth.ts`, `lib/admin-origin.ts` | Shared-password session and origin validation |
| `app/q/[slug]/route.ts`, `lib/dynamic-qr/` | Stable redirects, slug and destination handling |
| `prisma/schema.prisma` | Data models |
| `tests/` | Node regression tests |

## Order flow

```mermaid
sequenceDiagram
    participant U as Customer
    participant E as Editor and cart
    participant O as Order API
    participant D as PostgreSQL
    U->>E: Choose goal, content, design and format
    E->>E: Store cart locally
    U->>E: Submit demo order
    E->>O: POST order fields and items
    O->>O: Bound body, validate schema and QR payloads
    O->>D: Insert order with server-side demo price
    D-->>O: Persisted order
    O-->>E: 201 ID, price, status
    E->>E: Clear cart on success
```

A business goal is optional storefront metadata, not a new order API field. Legacy cart defaults preserve format, size and quantity. The checkout does not integrate a payment gateway.

## Dynamic QR flow

```mermaid
sequenceDiagram
    participant A as Authenticated admin
    participant M as Admin API
    participant D as PostgreSQL
    participant V as Visitor
    participant R as Public redirect route
    A->>M: Create or edit destination
    M->>M: Validate session, origin and HTTPS URL
    M->>D: Persist destination and active state
    M-->>A: Stable public QR URL
    V->>R: Scan and request /q/:slug
    R->>D: Lookup current record
    alt Active and valid
        R-->>V: 302 to destination, no-store
    else Invalid or missing
        R-->>V: 404 or 410
    else Database failure
        R-->>V: 503
    end
```

The locale middleware excludes public redirect paths. A destination is never fetched by the redirect service. No scan analytics are stored. See [Dynamic QR design](dynamic-qr-proposal.md).

## Data model

```mermaid
erDiagram
    Order {
        Int id PK
        DateTime createdAt
        DateTime updatedAt
        String status
        String template
        Int priceKop
        String customerName
        String customerPhone
        String city
        String npOffice
        String customerNote
        String deliveryMethod
        String paymentMethod
        String itemsJson
    }
    DynamicQr {
        String id PK
        String slug UK
        String targetUrl
        Boolean active
        DateTime createdAt
        DateTime updatedAt
    }
```

No relationship is implemented between the two models. Items are stored as a JSON string snapshot, not normalized order-item records. There are no customer accounts, ownership relations or scan events.

## Trust boundaries and limitations

Public order/QR requests are validated; JSON streams are limited to 64 KiB before parsing. Admin mutations require a same-origin request and admin access where applicable. The password-derived session token is carried in an HttpOnly, SameSite=Lax cookie (Secure in production); it is a single shared-admin demo model, not individually revocable sessions or role-based access. A strong private password and rate limiting are important before commercial deployment. Cart contents and order snapshots may contain sensitive QR payloads (e.g. Wi-Fi credentials); avoid real data in demos and define retention/access policies before launch. Dependency audit findings remain a separate release concern.

Deployment configuration and database changes are documented in [deployment.md](deployment.md).

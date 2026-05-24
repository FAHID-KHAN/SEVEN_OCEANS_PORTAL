---
name: architecture-details
description: "Full technical architecture — file structure, API routes, DB schema, pricing engine, auth flow"
metadata: 
  node_type: memory
  type: project
  originSessionId: 1fa81d27-2a53-4d17-a3f1-47735a3c6791
---

# Architecture Details

## Route Groups (Next.js App Router)
```
src/app/
├── page.tsx                          # Public landing page
├── layout.tsx                        # Root layout — PWA meta, Inter font
├── (auth)/                           # Login + Register — no layout guard
├── (customer)/layout.tsx             # Guard: requires CUSTOMER session → /login
├── (customer)/[dashboard|products|cart|checkout|orders|negotiations]/
├── (supplier)/layout.tsx             # Guard: requires SUPPLIER → /login; wrong role → /admin or /dashboard
├── (supplier)/supplier/[dashboard|materials|bids]/
├── admin/layout.tsx                  # Guard: requires ADMIN or SUPER_ADMIN → /login
├── admin/[page|materials|products|orders|customers|negotiations|supplier-bids|suppliers|settings]/
└── api/                              # 19 route files (see API section)
```

**Critical:** Next.js 16 requires `params` to be awaited in route handlers:
```typescript
export async function GET(req, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;  // MUST await — not params.id
}
```

**Also critical:** `useSearchParams()` must be wrapped in `<Suspense>` for static export — already fixed in `/login/page.tsx`.

## API Routes (19 total)
```
/api/auth/[...nextauth]       NextAuth handler
/api/auth/register            POST — create account
/api/products                 GET (public), POST (admin)
/api/products/[id]            GET, PATCH, DELETE
/api/materials                GET, POST (admin)
/api/materials/[id]           GET, PATCH (triggers cascade), DELETE
/api/categories               GET (public)
/api/cart                     GET, POST, DELETE
/api/orders                   GET, POST
/api/orders/[id]              GET, PATCH
/api/negotiations             GET, POST
/api/negotiations/[id]        GET, POST (message/counter/accept/reject)
/api/users                    GET (admin)
/api/supplier/materials       GET (supplier only — own assignments)
/api/supplier/bids            GET, POST (supplier only)
/api/admin/stats              GET — dashboard KPIs
/api/admin/suppliers          GET, POST (assign/unassign material)
/api/admin/supplier-bids      GET (with status filter)
/api/admin/supplier-bids/[id] POST (approve/reject → triggers cascade)
```

## Database Schema (Prisma)
Key models:
- `User` — roles: `CUSTOMER | SUPPLIER | ADMIN | SUPER_ADMIN`
- `Material` — `costPerUnit` is the live price feed
- `MaterialPriceHistory` — audit trail of every price change
- `SupplierMaterial` — join: which materials a supplier can bid on
- `SupplierBid` — status: `PENDING | APPROVED | REJECTED`
- `Product` — `materialCost` and `finalPrice` are auto-computed
- `ProductMaterial` — join: product uses X units of material Y
- `CartItem`, `Order`, `OrderItem`
- `Negotiation` + `NegotiationMessage` — senderRole is String not enum
- `Setting` — key/value store (whatsapp_number, price_update_day)

## Pricing Engine (`src/lib/pricing.ts`)
```
materialCost = Σ( material.costPerUnit × productMaterial.quantityPerUnit )
finalPrice   = materialCost × (1 + markupPercent / 100)
```
Cascade fires when:
1. Admin edits material cost → `PATCH /api/materials/[id]`
2. Admin approves supplier bid → `POST /api/admin/supplier-bids/[id]`

Both call `cascadeMaterialPriceChange(materialId)` → parallel `recalculateProductPrice()` for all linked products.

## Auth Flow (`src/lib/auth.ts`)
- NextAuth v5, JWT strategy, credentials provider
- `authorize()` wrapped in try/catch (returns null on any error — prevents "Configuration" 500)
- `requireRole(...roles)` helper used in all protected API routes
- Login redirects by role: CUSTOMER→/dashboard, SUPPLIER→/supplier/dashboard, ADMIN→/admin

## WhatsApp Integration (`src/components/ui/whatsapp-negotiate.tsx`)
- Deep link: `https://wa.me/{PHONE}?text={encodedMessage}`
- Phone number from `NEXT_PUBLIC_WHATSAPP_NUMBER` env var
- Pre-fills message with role, name, product, current price
- Two message formats: buyer ("Price Negotiation Request") and supplier ("Supplier Price Bid")

**Related memories:** [[project-overview]], [[design-system]], [[completed-work]]

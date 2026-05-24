# Seven Oceans Group — B2B Commerce Portal

> Full-stack B2B e-commerce platform powering the **Seven Oceans Group** (7og.co) trade network.
> Buyers browse and order seafood products at live, dynamically-priced rates.
> Suppliers submit weekly price bids that cascade automatically through the pricing engine.
> Admins review bids, manage inventory, and handle negotiations — all from one dashboard.

**Stack:** Next.js 16 · TypeScript · PostgreSQL · Prisma ORM · NextAuth v5 · Tailwind CSS · shadcn/ui · TanStack Query v5

---

## Table of Contents

1. [Architecture](#architecture)
2. [User Roles & Portals](#user-roles--portals)
3. [Full Website Workflow](#full-website-workflow)
4. [Page Reference](#page-reference)
5. [API Endpoint Reference](#api-endpoint-reference)
6. [Dynamic Pricing Engine](#dynamic-pricing-engine)
7. [WhatsApp Negotiate Flow](#whatsapp-negotiate-flow)
8. [Database Schema](#database-schema)
9. [Quick Start](#quick-start)
10. [Demo Accounts](#demo-accounts)
11. [Project Structure](#project-structure)
12. [Environment Variables](#environment-variables)
13. [Tech Stack](#tech-stack)

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                        Next.js 16  App Router                        │
│                                                                      │
│  ┌───────────────┐  ┌──────────────────┐  ┌────────────────────┐    │
│  │ Buyer Portal  │  │ Supplier Portal  │  │    Admin Panel     │    │
│  │ /dashboard    │  │ /supplier/...    │  │  /admin/...        │    │
│  │ /products     │  │   dashboard      │  │  dashboard         │    │
│  │ /cart         │  │   materials      │  │  materials+pricing │    │
│  │ /checkout     │  │   bids           │  │  supplier bids     │    │
│  │ /orders       │  │                  │  │  suppliers+assign  │    │
│  │ /negotiations │  │  [SUPPLIER role] │  │  products/orders   │    │
│  │               │  │                  │  │  customers/settings│    │
│  │ [CUSTOMER]    │  │                  │  │  [ADMIN/SUPER_ADM] │    │
│  └───────────────┘  └──────────────────┘  └────────────────────┘    │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                     API Routes  /api/*                        │   │
│  │  /auth/register    /products        /materials                │   │
│  │  /cart             /orders          /negotiations             │   │
│  │  /categories       /users           /admin/stats             │   │
│  │  /supplier/materials   /supplier/bids                         │   │
│  │  /admin/suppliers      /admin/supplier-bids                   │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌──────────────┐   ┌──────────────────┐   ┌─────────────────────┐  │
│  │Pricing Engine│   │  NextAuth v5     │   │ WhatsApp Integration│  │
│  │cascade logic │   │  JWT + Roles     │   │ wa.me deep links    │  │
│  └──────────────┘   └──────────────────┘   └─────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
                                │
                  ┌─────────────▼─────────────┐
                  │      PostgreSQL Database    │
                  │       via Prisma ORM        │
                  └────────────────────────────┘
```

---

## User Roles & Portals

| Role | Portal | Login redirects to | Access |
|---|---|---|---|
| `CUSTOMER` | Buyer Portal | `/dashboard` | Products, cart, orders, negotiations |
| `SUPPLIER` | Supplier Portal | `/supplier/dashboard` | Assigned materials, bid submission, bid history |
| `ADMIN` | Admin Panel | `/admin` | Full CRUD — materials, products, orders, negotiations, supplier management |
| `SUPER_ADMIN` | Admin Panel | `/admin` | Everything ADMIN has + delete operations |

All portals are **layout-guarded server-side** via `auth()` — unauthenticated requests redirect to `/login`.

---

## Full Website Workflow

### 1 — Landing Page (`/`)
Visitors see the public marketing page: hero banner, featured products, about section, and a call-to-action to sign up or log in. No authentication required.

### 2 — Authentication (`/login`, `/register`)
- **Register** at `/register`: fill name, email, password, company, phone, country. Role defaults to `CUSTOMER`. Suppliers and admins are created manually or by admin.
- **Login** at `/login`: email + password. On success, NextAuth issues a JWT session cookie and redirects:
  - `CUSTOMER` → `/dashboard`
  - `SUPPLIER` → `/supplier/dashboard`
  - `ADMIN` / `SUPER_ADMIN` → `/admin`

---

### Buyer Workflow

```
Login → /dashboard
  │
  ├── Browse products (/products)
  │     Filter by category · Search by name
  │     See live finalPrice (auto-updated when supplier bids are approved)
  │
  ├── View product detail (/products/[slug])
  │     Images · Description · Min order qty · Stock
  │     "Add to Cart"  OR  "Negotiate on WhatsApp"
  │
  ├── Cart (/cart)
  │     Adjust quantities · Remove items
  │     Proceed to checkout
  │
  ├── Checkout (/checkout)
  │     Shipping address · Notes · Order summary
  │     Place order → creates Order with status PENDING
  │
  ├── Orders (/orders)
  │     List all orders with status badges
  │     Click → /orders/[id] for step-by-step tracker
  │     Tracker: Pending → Confirmed → Shipped → Delivered
  │
  └── Negotiations (/negotiations)
        Submit a price negotiation for any product
        Chat thread with admin: counter-offers, accept, reject
        On ACCEPTED → can convert to order at the agreed price
```

---

### Supplier Workflow

```
Login → /supplier/dashboard
  │     Stats: total assigned materials, pending bids, approved bids, rejected bids
  │
  ├── My Materials (/supplier/materials)
  │     See all materials assigned by admin
  │     Each card shows: current cost/unit, linked products & their buyer prices
  │     Expand → Submit a new price bid (price + optional notes)
  │     Pending bid notice: only 1 active bid per material at a time
  │     Bid history with PENDING / APPROVED / REJECTED status
  │     "Negotiate on WhatsApp" button → opens WhatsApp with pre-filled message
  │
  └── My Bids (/supplier/bids)
        Full bid history across all materials
        Status breakdown: pending / approved / rejected counts
```

**Bid lifecycle:**
```
Supplier submits bid (PENDING)
      │
      ▼
Admin sees it in /admin/supplier-bids
      │
      ├── Approve → material.costPerUnit updated
      │              → MaterialPriceHistory entry created
      │              → cascadeMaterialPriceChange() fires
      │              → all linked product finalPrices recalculated
      │              → buyers see updated prices immediately
      │
      └── Reject  → bid marked REJECTED, supplier can submit new bid
```

---

### Admin Workflow

```
Login → /admin (Dashboard)
  │     Revenue chart · Order KPIs · Pending supplier bids alert
  │     Recent orders · Top products
  │
  ├── Supplier Bids (/admin/supplier-bids)  ← review queue
  │     List all bids: PENDING / APPROVED / REJECTED filter
  │     Each bid shows: supplier name, material, current price, bid price, delta %
  │     Approve → triggers price cascade (updates material + all linked products)
  │     Reject  → supplier can submit a new bid
  │
  ├── Suppliers (/admin/suppliers)
  │     List all supplier accounts with stats
  │     Expand supplier → toggle material assignments (assign/unassign)
  │     Controls which materials a supplier can bid on
  │
  ├── Materials & Pricing (/admin/materials)
  │     Create / edit materials (name, unit, costPerUnit, currency, supplier)
  │     Direct price edit also triggers cascade (same as approved bid)
  │     Price history log: every change with who made it and old → new price
  │
  ├── Products (/admin/products)
  │     Create / edit / disable products
  │     Link materials to product (materialId + quantityPerUnit)
  │     Set markup % → finalPrice auto-computed and saved
  │
  ├── Orders (/admin/orders)
  │     Filter by status · Search by order number or customer
  │     Update status: Pending → Confirmed → Shipped → Delivered
  │     View order detail with line items
  │
  ├── Customers (/admin/customers)
  │     View all registered buyer accounts
  │     See order count and negotiation count per customer
  │
  ├── Negotiations (/admin/negotiations)
  │     Inbox of all active negotiations
  │     Open thread: send messages, counter-offer with new price, accept, reject
  │     Accepted negotiations can be converted to orders
  │
  └── Settings (/admin/settings)
        Key-value store for site-wide config
        whatsapp_number — the number all Negotiate buttons call
        price_update_day — informational label for the weekly update cycle
```

---

## Page Reference

### Public Pages
| Route | Description |
|---|---|
| `/` | Landing page — hero, featured products, about |
| `/login` | Sign-in form; redirects by role on success |
| `/register` | New account registration (creates CUSTOMER) |

### Buyer Portal — requires `CUSTOMER` session
| Route | Description |
|---|---|
| `/dashboard` | Welcome, recent orders, quick links |
| `/products` | Product catalogue with search + category filter |
| `/products/[slug]` | Product detail: images, price, stock, add to cart, WhatsApp negotiate |
| `/cart` | Shopping cart — quantity controls, line totals |
| `/checkout` | Address form + order placement |
| `/orders` | List of all orders with status badges |
| `/orders/[id]` | Order detail + visual step-by-step status tracker |
| `/negotiations` | List of all price negotiations |
| `/negotiations/[id]` | Chat thread: messages, counter-offers, accept/reject |

### Supplier Portal — requires `SUPPLIER` session
| Route | Description |
|---|---|
| `/supplier/dashboard` | Stats overview: assigned materials, bid counts |
| `/supplier/materials` | Assigned materials, bid submission form, bid history, WhatsApp button |
| `/supplier/bids` | Full bid history with status breakdown |

### Admin Panel — requires `ADMIN` or `SUPER_ADMIN` session
| Route | Description |
|---|---|
| `/admin` | Dashboard: revenue chart, KPIs, pending bid alert, recent orders |
| `/admin/supplier-bids` | Review queue: approve / reject supplier price bids |
| `/admin/suppliers` | Supplier accounts + material assignment controls |
| `/admin/materials` | Materials CRUD + direct price edit + price history log |
| `/admin/products` | Products CRUD + material linkage + markup setting |
| `/admin/orders` | Orders list + status management |
| `/admin/customers` | Registered buyer accounts |
| `/admin/negotiations` | Negotiation inbox + chat + counter-offer + accept/reject |
| `/admin/settings` | Site config (WhatsApp number, update schedule, etc.) |

---

## API Endpoint Reference

All endpoints return JSON. Protected routes require a valid NextAuth session cookie.

---

### Authentication

#### `POST /api/auth/register`
Create a new user account.
- **Auth:** None
- **Body:** `{ name, email, password, company?, phone?, country? }`
- **Returns:** `{ user: { id, email, name, role } }`
- **Errors:** `409` if email already registered

#### `POST /api/auth/callback/credentials` *(NextAuth internal)*
Authenticate with email + password. Returns a session cookie on success.
Use `signIn("credentials", { email, password, redirect: false })` from the client.

#### `GET /api/auth/session` *(NextAuth internal)*
Returns the current session: `{ user: { id, email, name, role, image }, expires }` or `{}` if unauthenticated.

---

### Products

#### `GET /api/products`
List active products. Supports pagination and filtering.
- **Auth:** None (public)
- **Query params:**
  - `q` — search by name
  - `slug` — exact slug lookup (returns single product)
  - `category` — filter by category slug
  - `page` (default: 1), `limit` (default: 12)
  - `featured=true` — only featured products
- **Returns:** `{ products: [...], total, page, limit }`

#### `POST /api/products`
Create a new product.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Body:** `{ name, slug?, sku, categoryId, markupPercent, unit, stock, minOrderQty?, description?, status?, imageUrls?, tags?, isFeatured?, materials: [{ materialId, quantityPerUnit, notes? }] }`
- **Returns:** Created product with computed `materialCost` and `finalPrice`

#### `GET /api/products/[id]`
Get a single product by database ID.
- **Auth:** None (public)
- **Returns:** Full product object with materials and category

#### `PATCH /api/products/[id]`
Update a product. Triggers price recalculation if materials or markup change.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Body:** Any subset of product fields
- **Returns:** Updated product

#### `DELETE /api/products/[id]`
Delete a product.
- **Auth:** `SUPER_ADMIN` only
- **Returns:** `{ deleted: true }`

---

### Materials

#### `GET /api/materials`
List all materials.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Query params:** `q` — search by name
- **Returns:** `{ materials: [...] }` with price history and linked products

#### `POST /api/materials`
Create a new material.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Body:** `{ name, unit, costPerUnit, currency?, supplier?, description?, sku? }`
- **Returns:** Created material

#### `GET /api/materials/[id]`
Get a single material with full price history.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Returns:** Material + `priceHistory[]` + linked `products[]`

#### `PATCH /api/materials/[id]`
Update a material. If `costPerUnit` changes, logs price history and triggers product price cascade.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Body:** Any subset of material fields
- **Returns:** `{ material, affectedProducts }` — count of products recalculated

#### `DELETE /api/materials/[id]`
Delete a material.
- **Auth:** `SUPER_ADMIN` only
- **Returns:** `{ deleted: true }`

---

### Categories

#### `GET /api/categories`
List all categories with product count.
- **Auth:** None (public)
- **Returns:** `{ categories: [{ id, name, slug, _count: { products } }] }`

---

### Cart

#### `GET /api/cart`
Get the current user's cart.
- **Auth:** Any authenticated user
- **Returns:** `{ items: [{ id, product, quantity, unitPrice }], total }`

#### `POST /api/cart`
Add an item to cart, or update quantity if already in cart.
- **Auth:** Any authenticated user
- **Body:** `{ productId, quantity }`
- **Returns:** Updated cart item

#### `DELETE /api/cart`
Remove an item from cart.
- **Auth:** Any authenticated user
- **Query params:** `itemId` — the CartItem ID to remove
- **Returns:** `{ removed: true }`

---

### Orders

#### `GET /api/orders`
List orders.
- **Auth:** Any authenticated user
- CUSTOMERS see only their own orders. ADMIN/SUPER_ADMIN see all.
- **Query params:** `status`, `page`, `limit`
- **Returns:** `{ orders: [...], total }`

#### `POST /api/orders`
Place a new order from the current cart contents.
- **Auth:** `CUSTOMER`
- **Body:** `{ shippingAddress: { line1, city, country }, notes? }`
- **Side effects:** Creates Order + OrderItems, clears cart, snapshots unit prices at time of order
- **Returns:** Created order with `orderNumber`

#### `GET /api/orders/[id]`
Get a single order with full line items.
- **Auth:** Order's owner, or ADMIN/SUPER_ADMIN
- **Returns:** Full order object

#### `PATCH /api/orders/[id]`
Update order status or payment status.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Body:** `{ status?, paymentStatus?, trackingNumber? }`
- **Returns:** Updated order

---

### Negotiations

#### `GET /api/negotiations`
List negotiations.
- **Auth:** Any authenticated user
- CUSTOMERS see only their own. ADMIN/SUPER_ADMIN see all.
- **Query params:** `status`, `page`, `limit`
- **Returns:** `{ negotiations: [...], total }`

#### `POST /api/negotiations`
Open a new price negotiation for a product.
- **Auth:** `CUSTOMER`
- **Body:** `{ productId, quantity, requestedPrice, message }`
- **Constraint:** One active negotiation per customer per product — returns `409` if duplicate
- **Returns:** Created negotiation with opening message

#### `GET /api/negotiations/[id]`
Get full negotiation thread.
- **Auth:** Negotiation owner, or ADMIN/SUPER_ADMIN
- **Returns:** Negotiation + `messages[]` ordered by time

#### `POST /api/negotiations/[id]`
Send a message or take an action on a negotiation.
- **Auth:** Negotiation owner, or ADMIN/SUPER_ADMIN
- **Body:**
  ```json
  {
    "action": "message" | "counter" | "accept" | "reject",
    "message": "Your message here",
    "priceOffer": 12.50
  }
  ```
  `priceOffer` is required when `action` is `"counter"`.
- **Action effects:**
  - `message` — appends to thread, no status change
  - `counter` — appends message with price offer, sets status to `COUNTER_OFFERED`
  - `accept` — sets status to `ACCEPTED`, records `finalPrice`
  - `reject` — sets status to `REJECTED`
- **Returns:** Updated negotiation + new message

---

### Supplier Routes — requires `SUPPLIER` session

#### `GET /api/supplier/materials`
Get materials assigned to the logged-in supplier, with bid history and linked product prices.
- **Auth:** `SUPPLIER`
- **Returns:** `{ materials: [{ ...material, bids[], products[] }] }`

#### `GET /api/supplier/bids`
Get all bids submitted by the logged-in supplier.
- **Auth:** `SUPPLIER`
- **Returns:** `{ bids: [...] }` ordered newest first

#### `POST /api/supplier/bids`
Submit a new price bid for an assigned material.
- **Auth:** `SUPPLIER`
- **Body:** `{ materialId, bidPrice, notes? }`
- **Constraints:**
  - Supplier must be assigned to that material — returns `403` if not
  - Only one `PENDING` bid per material per supplier at a time — returns `409` if duplicate
- **Returns:** Created bid with `status: "PENDING"`

---

### Admin — Supplier Management — requires `ADMIN` session

#### `GET /api/admin/suppliers`
List all supplier accounts with assigned materials and pending bid counts.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Returns:** `{ suppliers: [{ ...user, suppliedMaterials[], bids[] }] }`

#### `POST /api/admin/suppliers`
Assign or unassign a material to/from a supplier.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Body:** `{ supplierId, materialId, action: "assign" | "unassign" }`
- **Returns:** `{ action: "assigned" | "unassigned" }`

#### `GET /api/admin/supplier-bids`
List all supplier bids, with optional status filter.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Query params:** `status` — `PENDING` | `APPROVED` | `REJECTED`
- **Returns:** `{ bids: [{ ...bid, supplier, material }] }` ordered newest first

#### `POST /api/admin/supplier-bids/[id]`
Approve or reject a supplier bid.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Body:** `{ action: "approve" | "reject" }`
- **On approve:**
  1. Marks bid `APPROVED`, records `reviewedAt` and `reviewedById`
  2. Creates `MaterialPriceHistory` entry (old price → bid price)
  3. Updates `material.costPerUnit` to `bid.bidPrice`
  4. Calls `cascadeMaterialPriceChange(materialId)` — recalculates all linked product prices
- **Returns:** `{ status: "approved", affectedProducts: N }` or `{ status: "rejected" }`
- **Errors:** `400` if bid is not PENDING; `404` if bid not found

---

### Admin — Stats & Users

#### `GET /api/admin/stats`
Dashboard KPIs.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Returns:**
  ```json
  {
    "totalRevenue": 0.00,
    "totalOrders": 0,
    "activeProducts": 0,
    "pendingNegotiations": 0,
    "pendingSupplierBids": 0,
    "revenueByMonth": [...],
    "topProducts": [...],
    "recentOrders": [...]
  }
  ```

#### `GET /api/users`
List users.
- **Auth:** `ADMIN` or `SUPER_ADMIN`
- **Query params:** `role` — filter by role; `q` — search by name/email
- **Returns:** `{ users: [...] }`

---

## Dynamic Pricing Engine

File: [src/lib/pricing.ts](src/lib/pricing.ts)

### Formula
```
materialCost = Σ ( material.costPerUnit × productMaterial.quantityPerUnit )
finalPrice   = materialCost × ( 1 + markupPercent / 100 )
```

### When does the cascade fire?
| Trigger | Route |
|---|---|
| Admin edits a material's cost directly | `PATCH /api/materials/[id]` |
| Admin approves a supplier bid | `POST /api/admin/supplier-bids/[id]` with `action: "approve"` |

Both paths call `cascadeMaterialPriceChange(materialId)` which recalculates every product linked to that material in parallel — atomically, in one DB pass.

### Functions

| Function | Description |
|---|---|
| `recalculateProductPrice(productId)` | Recomputes and saves `materialCost` + `finalPrice` for one product |
| `cascadeMaterialPriceChange(materialId)` | Finds all products using this material, calls `recalculateProductPrice` on each in parallel. Returns count of products updated. |
| `previewPrice(materialCost, markupPercent)` | Returns `{ finalPrice, markupAmount }` without writing to DB — used for admin UI previews |
| `negotiationDiscount(listedPrice, offeredPrice)` | Returns the discount % a buyer is requesting — used in negotiation display |

### Example

Material: **Crude Fish Oil** — `costPerUnit: $1.80/litre`  
Product: **Premium Fish Oil** — uses `1.05 litres` per unit, `markupPercent: 30%`

```
materialCost = 1.80 × 1.05 = $1.89
finalPrice   = 1.89 × 1.30 = $2.457   ← what buyers see
```

Supplier bids `$1.95/litre`. Admin approves:
```
materialCost = 1.95 × 1.05 = $2.0475
finalPrice   = 2.0475 × 1.30 = $2.662  ← buyers see this new price automatically
```

---

## WhatsApp Negotiate Flow

Both buyers and suppliers have a **"Negotiate on WhatsApp"** button that opens a conversation with the business owner — no typing required.

Component: [src/components/ui/whatsapp-negotiate.tsx](src/components/ui/whatsapp-negotiate.tsx)

### How it works
1. Constructs a deep link: `https://wa.me/{PHONE}?text={encodedMessage}`
2. Pre-fills a formatted message with: role, name, product/material name, current price
3. Opens in a new tab → WhatsApp Web or the mobile app

### Message format — Buyer
```
*[Price Negotiation Request]* — Seven Oceans Portal

👤 Name: Acme Corp Buyer
🔖 Role: Buyer
📦 Product / Material: Atlantic Salmon Fillet
💵 Current Listed Price: $18.50 / kg

I would like to negotiate the price for a bulk order. Please get back to me.
```

### Message format — Supplier
```
*[Supplier Price Bid]* — Seven Oceans Portal

👤 Name: Nord Sea Fisheries
🔖 Role: Supplier
📦 Product / Material: Atlantic Salmon
💵 Current Listed Price: $14.20 / kg

I would like to submit a new price bid for this material. Please review.
```

### Configuration
Set the WhatsApp number in `.env`:
```env
NEXT_PUBLIC_WHATSAPP_NUMBER="880XXXXXXXXXX"
```
Also editable in the admin panel at `/admin/settings` (key: `whatsapp_number`).  
Format: country code + number, no `+` or spaces (e.g. `8801712345678`).

---

## Database Schema

```
User
  id · email · passwordHash · role (CUSTOMER|SUPPLIER|ADMIN|SUPER_ADMIN)
  name · phone · company · designation · country · address · avatar
  isActive · createdAt · updatedAt

Category
  id · name · slug · description · imageUrl · sortOrder

Material
  id · name · unit · costPerUnit · currency · supplier · description · sku
  ↳ MaterialPriceHistory
      id · materialId · oldPrice · newPrice · notes · updatedById · createdAt

SupplierMaterial  (join: supplier ↔ material assignment)
  id · supplierId · materialId · assignedAt
  UNIQUE(supplierId, materialId)

SupplierBid
  id · supplierId · materialId · bidPrice · notes
  status (PENDING | APPROVED | REJECTED)
  reviewedAt · reviewedById · createdAt · updatedAt

Product
  id · name · slug · sku · categoryId · description
  materialCost (auto) · markupPercent · finalPrice (auto)
  stock · unit · minOrderQty · status (ACTIVE|INACTIVE|OUT_OF_STOCK)
  imageUrls · tags · isFeatured · createdAt · updatedAt
  ↳ ProductMaterial
      id · productId · materialId · quantityPerUnit · notes

CartItem
  id · userId · productId · quantity · unitPrice

Order
  id · orderNumber · customerId
  status (PENDING | CONFIRMED | SHIPPED | DELIVERED | CANCELLED)
  paymentStatus (PENDING | PAID | REFUNDED)
  subtotal · discount · totalAmount · shippingAddress · notes · trackingNumber
  ↳ OrderItem
      id · orderId · productId · quantity · unitPrice · totalPrice

Negotiation
  id · customerId · productId · quantity
  listedPrice · requestedPrice · counterPrice · finalPrice
  status (PENDING | COUNTER_OFFERED | ACCEPTED | REJECTED | CONVERTED)
  notes · expiresAt · createdAt · updatedAt
  ↳ NegotiationMessage
      id · negotiationId · senderId · senderRole (string) · message
      priceOffer · createdAt

Setting
  id · key · value · label · updatedAt
  (e.g. whatsapp_number, price_update_day)
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ (local, Supabase, Neon, or Railway)

### 1. Install
```bash
cd seven
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/seven_oceans"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_WHATSAPP_NUMBER="880XXXXXXXXXX"
```

### 3. Set Up Database
```bash
npx prisma db push     # create tables from schema
npx prisma db seed     # load demo data
```

> ⚠️ If a breaking schema change was made (e.g. enum added), run:
> ```bash
> npx prisma db push --force-reset && npx prisma db seed
> ```

### 4. Run
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### Useful Commands
```bash
npm run dev            # Development server with hot reload
npm run build          # Production build
npx prisma studio      # Visual DB browser at localhost:5555
npx prisma generate    # Regenerate client after schema changes
npx prisma db seed     # Re-run seed (wipes and re-fills data)
```

---

## Demo Accounts

Seeded by `prisma/seed.ts`:

| Role | Email | Password | Notes |
|---|---|---|---|
| `SUPER_ADMIN` | superadmin@7og.co | `Admin@1234` | Full access + delete operations |
| `ADMIN` | admin@7og.co | `Admin@1234` | All CRUD, no deletes |
| `CUSTOMER` | buyer@acme.com | `Customer@1234` | Buyer portal access |
| `SUPPLIER` | supplier@nordsea.com | `Supplier@1234` | Supplier portal — pre-assigned to Salmon, Tilapia, Fish Oil materials |

---

## Project Structure

```
seven/
├── prisma/
│   ├── schema.prisma          # Full DB schema — source of truth
│   └── seed.ts                # Demo data: categories, materials, products, users
│
├── src/
│   ├── app/
│   │   ├── page.tsx                       # Landing page (public)
│   │   ├── layout.tsx                     # Root layout + providers
│   │   │
│   │   ├── (auth)/                        # Auth pages — no layout guard
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   │
│   │   ├── (customer)/                    # Buyer portal — guards: CUSTOMER session
│   │   │   ├── layout.tsx                 # Redirects to /login if unauthenticated
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── products/page.tsx
│   │   │   ├── products/[slug]/page.tsx
│   │   │   ├── cart/page.tsx
│   │   │   ├── checkout/page.tsx
│   │   │   ├── orders/page.tsx
│   │   │   ├── orders/[id]/page.tsx
│   │   │   ├── negotiations/page.tsx
│   │   │   └── negotiations/[id]/page.tsx
│   │   │
│   │   ├── (supplier)/                    # Supplier portal — guards: SUPPLIER session
│   │   │   ├── layout.tsx                 # Redirects to /login or /admin for wrong role
│   │   │   └── supplier/
│   │   │       ├── dashboard/page.tsx
│   │   │       ├── materials/page.tsx
│   │   │       └── bids/page.tsx
│   │   │
│   │   ├── admin/                         # Admin panel — guards: ADMIN/SUPER_ADMIN
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                   # Dashboard with KPIs + charts
│   │   │   ├── materials/page.tsx
│   │   │   ├── products/page.tsx
│   │   │   ├── orders/page.tsx
│   │   │   ├── customers/page.tsx
│   │   │   ├── negotiations/page.tsx
│   │   │   ├── supplier-bids/page.tsx
│   │   │   ├── suppliers/page.tsx
│   │   │   └── settings/page.tsx
│   │   │
│   │   └── api/
│   │       ├── auth/
│   │       │   ├── [...nextauth]/route.ts    # NextAuth handler
│   │       │   └── register/route.ts         # POST — create account
│   │       ├── products/
│   │       │   ├── route.ts                  # GET list · POST create
│   │       │   └── [id]/route.ts             # GET · PATCH · DELETE
│   │       ├── materials/
│   │       │   ├── route.ts                  # GET list · POST create
│   │       │   └── [id]/route.ts             # GET · PATCH (triggers cascade) · DELETE
│   │       ├── categories/route.ts           # GET list
│   │       ├── cart/route.ts                 # GET · POST · DELETE
│   │       ├── orders/
│   │       │   ├── route.ts                  # GET list · POST create (from cart)
│   │       │   └── [id]/route.ts             # GET · PATCH status
│   │       ├── negotiations/
│   │       │   ├── route.ts                  # GET list · POST create
│   │       │   └── [id]/route.ts             # GET · POST (message/counter/accept/reject)
│   │       ├── users/route.ts                # GET list (admin)
│   │       ├── supplier/
│   │       │   ├── materials/route.ts        # GET — supplier's assigned materials + bids
│   │       │   └── bids/route.ts             # GET list · POST submit bid
│   │       └── admin/
│   │           ├── stats/route.ts            # GET — dashboard KPIs
│   │           ├── suppliers/route.ts        # GET list · POST assign/unassign material
│   │           └── supplier-bids/
│   │               ├── route.ts              # GET list (with status filter)
│   │               └── [id]/route.ts         # POST approve/reject → triggers cascade
│   │
│   ├── components/
│   │   ├── admin/
│   │   │   ├── Sidebar.tsx              # Nav: Dashboard, Materials, Bids, Suppliers…
│   │   │   ├── Header.tsx
│   │   │   ├── AdminSupplierBids.tsx    # Approve/reject UI
│   │   │   ├── AdminSuppliers.tsx       # Material assignment UI
│   │   │   └── ...
│   │   ├── supplier/
│   │   │   └── Sidebar.tsx              # Nav: Dashboard, Materials, Bids
│   │   ├── customer/
│   │   │   └── Navbar.tsx
│   │   ├── shared/
│   │   │   └── Providers.tsx            # SessionProvider + QueryClient + Toaster
│   │   └── ui/
│   │       ├── logo.tsx                 # SevenOceansLogo — circled-7 SVG + wordmark
│   │       ├── whatsapp-negotiate.tsx   # WhatsApp deep-link button
│   │       └── ...                      # shadcn/ui components
│   │
│   └── lib/
│       ├── auth.ts          # NextAuth config + requireRole() helper
│       ├── prisma.ts        # Prisma client singleton
│       ├── pricing.ts       # Pricing engine: recalculate, cascade, preview
│       └── utils.ts         # formatCurrency, formatDate, slugify, cn()
│
├── tailwind.config.ts       # brand (ocean blue) + gold palette tokens
├── .env                     # Local environment config (not committed)
└── package.json
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | ✅ | Random 32-byte secret for JWT signing — run `openssl rand -base64 32` |
| `NEXTAUTH_URL` | ✅ | Base URL of the app (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | ✅ | Phone number for all Negotiate buttons — format: `880XXXXXXXXXX` (no `+`) |

---

## Role-Based Access Control

```
SUPER_ADMIN  ─────────────────────────────────────────────
  All ADMIN capabilities + DELETE operations on any resource

ADMIN  ───────────────────────────────────────────────────
  Full /admin/* access
  GET / POST / PATCH on all API routes
  Approve or reject supplier bids (triggers price cascade)
  Assign materials to suppliers
  Manage negotiations, orders, products, materials

SUPPLIER  ────────────────────────────────────────────────
  /supplier/* pages only
  GET /api/supplier/materials  (own assignments only)
  GET / POST /api/supplier/bids  (own bids only)

CUSTOMER  ────────────────────────────────────────────────
  /(customer)/* pages only
  GET /api/products, /api/categories  (public endpoints)
  GET / POST / DELETE /api/cart  (own cart only)
  GET / POST /api/orders  (own orders only)
  GET / POST /api/negotiations  (own negotiations only)
```

**Server-side:** `requireRole()` called at the top of every protected API handler.  
**Client-side:** `auth()` in each portal's `layout.tsx` — redirects wrong-role sessions before the page renders.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | NextAuth.js v5 (JWT, credentials provider) |
| UI Components | Tailwind CSS + shadcn/ui + Radix UI |
| Charts | Recharts |
| Forms | React Hook Form |
| Validation | Zod |
| Data Fetching | TanStack Query v5 |
| Icons | Lucide React |

---

© 2025 Seven Oceans Group · [7og.co](https://7og.co)

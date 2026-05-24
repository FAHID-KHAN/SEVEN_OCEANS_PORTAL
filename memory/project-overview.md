---
name: project-overview
description: "High-level overview of the Seven Oceans Group B2B portal — what it is, tech stack, current status"
metadata: 
  node_type: memory
  type: project
  originSessionId: 1fa81d27-2a53-4d17-a3f1-47735a3c6791
---

# Seven Oceans Group — B2B Commerce Portal

**Location:** `/Users/fahidkhan/Desktop/seven`  
**Status:** Active development — dev server runs on `http://localhost:3000`  
**Not a git repo** — no version control initialised yet.

## What it is
A full-stack B2B wholesale procurement portal for Seven Oceans Group (7og.co). Three separate portals share one Next.js app:

| Portal | Route prefix | Role guard |
|---|---|---|
| Buyer portal | `/dashboard`, `/products`, `/cart`, `/orders`, `/negotiations` | `CUSTOMER` |
| Supplier portal | `/supplier/*` | `SUPPLIER` |
| Admin panel | `/admin/*` | `ADMIN` or `SUPER_ADMIN` |
| Public landing | `/` | none |

## Core Feature Set (ALL BUILT & WORKING)
- Live product catalogue with dynamic pricing
- Cart → Checkout → Order tracking (4-step status)
- Price negotiation chat thread (counter-offer, accept, reject)
- Supplier bid system: suppliers submit price bids → admin approves → product prices cascade
- WhatsApp Negotiate button on buyer product pages and supplier material cards
- Admin dashboard with KPIs, revenue chart, all CRUD

## Tech Stack
- **Framework:** Next.js 16.2.6 (App Router, Turbopack)
- **Language:** TypeScript
- **Database:** PostgreSQL via Prisma ORM
- **Auth:** NextAuth v5, JWT sessions, credentials provider
- **UI:** Tailwind CSS + shadcn/ui + Radix UI
- **Data fetching:** TanStack Query v5
- **Forms:** React Hook Form + Zod
- **Charts:** Recharts

**Related memories:** [[architecture-details]], [[demo-accounts]], [[completed-work]], [[next-steps]], [[design-system]]

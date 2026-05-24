---
name: env-config
description: "Environment variables, database config, and deployment notes for the Seven Oceans portal"
metadata: 
  node_type: memory
  type: reference
  originSessionId: 1fa81d27-2a53-4d17-a3f1-47735a3c6791
---

# Environment Configuration

## `.env` File (at `/Users/fahidkhan/Desktop/seven/.env`)
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/seven_oceans"
NEXTAUTH_SECRET="SOG-super-secret-nextauth-key-2025-seven-oceans-portal"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_WHATSAPP_NUMBER="8801XXXXXXXXX"   ← NEEDS UPDATING with real number
```

## WhatsApp Number Format
- No `+` prefix
- Country code + number only
- Example Bangladesh: `8801712345678`
- Must update in TWO places:
  1. `.env` → `NEXT_PUBLIC_WHATSAPP_NUMBER`
  2. Database `Setting` table → key `whatsapp_number`

## Database
- PostgreSQL running locally
- Schema managed by Prisma
- `npx prisma db push` — apply schema changes (non-destructive)
- `npx prisma db push --force-reset` — drop and recreate (needed for breaking enum changes)
- `npx prisma db seed` — populate demo data
- `npx prisma studio` — visual browser at localhost:5555
- `npx prisma generate` — regenerate client after schema changes

## Dev Server
- `npm run dev` — starts on port 3000
- Hot reload active; **but** after Prisma schema changes → must restart server for new client to load
- This caused the "Configuration" error on supplier login — stale server had old Prisma client without SUPPLIER enum

## Build
- `npm run build` — production build (Turbopack)
- Build passes cleanly as of last run
- All 44 routes compile (36 pages + 8 API groups)

**Related memories:** [[demo-accounts]], [[project-overview]]

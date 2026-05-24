---
name: demo-accounts
description: All demo login credentials seeded in the database for testing
metadata: 
  node_type: memory
  type: reference
  originSessionId: 1fa81d27-2a53-4d17-a3f1-47735a3c6791
---

# Demo Accounts

Seeded by `prisma/seed.ts`. Run `npx prisma db seed` to restore.

| Role | Email | Password | Notes |
|---|---|---|---|
| `SUPER_ADMIN` | superadmin@7og.co | `Admin@1234` | Full access including deletes |
| `ADMIN` | admin@7og.co | `Admin@1234` | Full CRUD, no deletes |
| `CUSTOMER` | buyer@acme.com | `Customer@1234` | Buyer portal |
| `SUPPLIER` | supplier@nordsea.com | `Supplier@1234` | Nord Sea Fisheries — assigned to Salmon, Tilapia, Fish Oil materials |

## Supplier Assignment
`supplier@nordsea.com` is pre-assigned to:
- Raw Salmon (MAT-SALMON-RAW)
- Tilapia Fillet (MAT-TILAPIA-FILLET)
- Crude Fish Oil (MAT-FISH-OIL)

## Database Reset
```bash
npx prisma db push --force-reset  # drops everything and recreates
npx prisma db seed                # re-populates demo data
```

**Why `--force-reset` was needed:** Schema change added `SUPPLIER` to the `Role` enum and changed `NegotiationMessage.senderRole` from enum to String — both breaking changes that required force reset.

**Related memories:** [[project-overview]], [[env-config]]

---
name: next-steps
description: "Remaining work, known gaps, and recommended next actions for the Seven Oceans portal"
metadata: 
  node_type: memory
  type: project
  originSessionId: 1fa81d27-2a53-4d17-a3f1-47735a3c6791
---

# Next Steps & Remaining Work

## 🔴 In Progress (interrupted mid-session)
The design overhaul was interrupted partway through. These files were updated but others still need doing:

**Done in current session:**
- [x] Product images added to DB
- [x] PWA manifest created
- [x] Root layout updated (PWA meta, viewport)
- [x] Landing page redesigned (no gold, ocean imagery, mobile-first)
- [x] Navbar rebuilt (hamburger mobile menu, sky-blue active states)
- [x] ProductCard rebuilt (image-first, animated add state, hover effects)

**Still TODO from design overhaul:**
- [ ] Products page (`/products/page.tsx`) — update filter chips to match new design, better mobile grid
- [ ] Customer dashboard (`/dashboard/page.tsx`) — remove card borders, fresher welcome section
- [ ] Product detail page (`/products/[slug]/page.tsx`) — image gallery, better layout
- [ ] Cart page — clean up design
- [ ] Orders / negotiations pages — consistent with new design
- [ ] Admin sidebar — remove gold from active state → use sky-500
- [ ] Admin header — clean up
- [ ] Supplier sidebar — remove gold from active state
- [ ] Auth pages (login/register) — update to sky-blue instead of gold
- [ ] `tailwind.config.ts` — remove `gold` palette entirely, add new accent tokens
- [ ] `globals.css` — update CSS variables

## 🟡 Config Still Needed (user action required)
- **WhatsApp number:** Replace `8801XXXXXXXXX` in `.env` (`NEXT_PUBLIC_WHATSAPP_NUMBER`) and in DB `Setting` table (`whatsapp_number` key) with real number
- **PWA icons:** `public/icon-192.png` and `public/icon-512.png` don't exist yet — manifest references them. Need to create or provide actual icon files
- **favicon.ico** — still using default Next.js favicon

## 🟢 Nice to Have / Future
- [ ] **Git init** — project has no version control at all
- [ ] **Email notifications** — on order placed, negotiation response (Resend or SendGrid)
- [ ] **Image upload** — admin UI to upload product images (currently just URL strings)
- [ ] **Stripe payments** — order payment integration
- [ ] **Search** — full-text product search with ranking
- [ ] **Customer profile page** — edit company info, address book
- [ ] **Order PDF / invoice** — downloadable order confirmation
- [ ] **Mobile PWA install prompt** — `beforeinstallprompt` handler
- [ ] **Real-time notifications** — supplier bid status updates (SSE or polling)
- [ ] **Supplier registration flow** — currently suppliers are created manually; add a /register?role=SUPPLIER flow pending admin approval

## 🔵 Known Bugs / Issues
- **`total` field on products API** — `/api/products` returns `pagination.total` not `total` at root. Product page uses it correctly but other consumers should be aware.
- **Admin stats zeros** — KPIs use nested keys (`orders.total`, `products.active`) not flat (`totalOrders`, `activeProducts`). Admin dashboard component reads them correctly; just inconsistent with README example.
- **No `public/icon-192.png`** — manifest.json references it but it doesn't exist; PWA install will fail until icons are added.

**Related memories:** [[completed-work]], [[design-system]], [[env-config]]

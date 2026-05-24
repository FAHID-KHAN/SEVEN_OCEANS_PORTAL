---
name: design-system
description: "Design tokens, color palette, component patterns, and the in-progress design overhaul direction"
metadata: 
  node_type: memory
  type: project
  originSessionId: 1fa81d27-2a53-4d17-a3f1-47735a3c6791
---

# Design System

## Current State (Post-Overhaul)
The design is migrating from "navy + gold" to "clean ocean blue + white". Some components still use gold; the overhaul is in progress.

### Color Palette (`tailwind.config.ts`)
```
brand:  #071D4A (900) → #1B60D8 (500) → #EEF5FF (50)   [ocean blue, deep navy]
gold:   #3D2C00 (900) → #C9A84C (500) → #FBF5E6 (50)   [DEPRECATED — being removed]
ocean:  #047857 (700) → #10B981 (500) → #ECFDF5 (50)   [success states]
```

### New Design Direction (sky-blue + clean white)
- **Primary accent:** `sky-500` (#0EA5E9) — replaces all `gold-500` uses
- **Backgrounds:** `white` and `slate-50` — replaces `gray-50`
- **Cards:** `bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-xl`
- **Text:** headings `text-slate-900`, body `text-slate-600`, muted `text-slate-400`
- **Buttons:**
  - Primary: `bg-sky-500 hover:bg-sky-600 text-white`
  - Secondary: `border-slate-200 hover:bg-slate-50`
  - Danger: `text-red-600 hover:bg-red-50`
- **Active nav links:** `bg-sky-50 text-sky-700` (was `bg-gold-500/15 text-gold-400`)

### Typography
- Font: Inter (Google Fonts, variable `--font-inter`)
- Headings: `font-bold` or `font-semibold`
- Labels: `text-xs font-semibold tracking-widest uppercase text-sky-600`

### Component Patterns
```
Cards:       rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all
Images:      aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-500
Badges:      bg-sky-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full
Category tag: bg-sky-50 text-sky-600 text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md
Loading:     animate-pulse bg-slate-100 rounded-2xl
```

### Category Gradient Map (ProductCard fallback)
```typescript
"fish-seafood":   "from-sky-400 to-cyan-500"
"fish-meal-oil":  "from-blue-400 to-blue-600"
"meat-products":  "from-rose-400 to-red-500"
"packaging-print":"from-amber-400 to-orange-500"
default:          "from-slate-400 to-slate-600"
```

## Logo (`src/components/ui/logo.tsx`)
- CircledSeven SVG — circle ring + "7" text, matches 7og.co
- `variant="light"` → white on dark backgrounds
- `variant="dark"` → brand-900 on white backgrounds
- Wordmark: "oceans" (font-light) + "GROUP" (small caps, tracking-widest)

## PWA Theme
- `theme_color`: `#0EA5E9` (sky-500)
- `background_color`: `#071D4A` (brand-900)
- Manifest at `public/manifest.json`
- **TODO:** `public/icon-192.png` and `public/icon-512.png` still need to be created

## Files Still Using Gold (TODO to clean up)
- `src/components/admin/Sidebar.tsx` — active state uses `bg-gold-500/15 text-gold-400`
- `src/components/supplier/Sidebar.tsx` — same
- `src/app/(auth)/login/page.tsx` — gold rule, gold focus ring
- `src/app/(auth)/register/page.tsx` — gold accents
- `tailwind.config.ts` — `gold` palette still defined

**Related memories:** [[project-overview]], [[completed-work]], [[next-steps]]

/**
 * Seed script — Seven Oceans Group portal
 * Run:  npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed.ts
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database…");

  // ── 1. USERS ──────────────────────────────────────────────────
  const adminPassword    = await bcrypt.hash("Admin@1234",    12);
  const customerPassword = await bcrypt.hash("Customer@1234", 12);
  const supplierPassword = await bcrypt.hash("Supplier@1234", 12);

  await prisma.user.upsert({
    where: { email: "superadmin@7og.co" },
    update: {},
    create: {
      name: "Super Admin",
      email: "superadmin@7og.co",
      passwordHash: adminPassword,
      role: "SUPER_ADMIN",
      company: "Seven Oceans Group",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@7og.co" },
    update: {},
    create: {
      name: "Portal Admin",
      email: "admin@7og.co",
      passwordHash: adminPassword,
      role: "ADMIN",
      company: "Seven Oceans Group",
    },
  });

  await prisma.user.upsert({
    where: { email: "buyer@acme.com" },
    update: {},
    create: {
      name: "Jane Buyer",
      email: "buyer@acme.com",
      passwordHash: customerPassword,
      role: "CUSTOMER",
      company: "ACME Imports Ltd",
      phone: "+44 20 7946 0958",
      country: "United Kingdom",
    },
  });

  // Demo supplier
  const supplier = await prisma.user.upsert({
    where: { email: "supplier@nordsea.com" },
    update: {},
    create: {
      name: "Nord Sea Fisheries",
      email: "supplier@nordsea.com",
      passwordHash: supplierPassword,
      role: "SUPPLIER",
      company: "Nord Sea Fisheries Ltd",
      phone: "+47 1234 5678",
      country: "Norway",
    },
  });

  console.log("✓ Users created");

  // ── 2. CATEGORIES ─────────────────────────────────────────────
  const catFish = await prisma.category.upsert({
    where: { slug: "fish-seafood" },
    update: {},
    create: { name: "Fish & Seafood", slug: "fish-seafood", description: "Premium white fish, filleting & export-quality preparations", sortOrder: 1 },
  });

  const catMeal = await prisma.category.upsert({
    where: { slug: "fish-meal-oil" },
    update: {},
    create: { name: "Fish Meal & Oil", slug: "fish-meal-oil", description: "Omega-rich fish meal and oils for aquaculture", sortOrder: 2 },
  });

  const catMeat = await prisma.category.upsert({
    where: { slug: "meat-products" },
    update: {},
    create: { name: "Meat Products", slug: "meat-products", description: "Beef, mutton and chicken — international certification", sortOrder: 3 },
  });

  const catPackaging = await prisma.category.upsert({
    where: { slug: "packaging" },
    update: {},
    create: { name: "Packaging & Print", slug: "packaging", description: "Corrugated boxes, PP packaging, commercial printing", sortOrder: 4 },
  });

  console.log("✓ Categories created");

  // ── 3. MATERIALS ──────────────────────────────────────────────
  const matSalmon = await prisma.material.upsert({
    where: { sku: "MAT-SALMON-RAW" },
    update: {},
    create: { name: "Raw Salmon", description: "Fresh Atlantic salmon, whole ungutted", unit: "kg", costPerUnit: 4.5, currency: "USD", supplier: "Nord Sea Fisheries", sku: "MAT-SALMON-RAW" },
  });
  const matTilapia = await prisma.material.upsert({
    where: { sku: "MAT-TILAPIA-RAW" },
    update: {},
    create: { name: "Raw Tilapia", description: "Fresh water tilapia", unit: "kg", costPerUnit: 2.2, currency: "USD", supplier: "Mymensingh Fish Farm", sku: "MAT-TILAPIA-RAW" },
  });
  const matFishOil = await prisma.material.upsert({
    where: { sku: "MAT-FISH-OIL" },
    update: {},
    create: { name: "Crude Fish Oil", description: "Unrefined omega-3 fish oil", unit: "litre", costPerUnit: 1.8, currency: "USD", supplier: "SOFMOL Processing", sku: "MAT-FISH-OIL" },
  });
  const matFishMeal = await prisma.material.upsert({
    where: { sku: "MAT-FISH-MEAL" },
    update: {},
    create: { name: "Fish Meal Powder", description: "High-protein dried fish meal", unit: "kg", costPerUnit: 0.95, currency: "USD", supplier: "SOFMOL Processing", sku: "MAT-FISH-MEAL" },
  });
  const matBeef = await prisma.material.upsert({
    where: { sku: "MAT-BEEF-LEAN" },
    update: {},
    create: { name: "Lean Beef Cut", description: "Certified halal lean beef", unit: "kg", costPerUnit: 6.5, currency: "USD", supplier: "KN Foods Dhaka", sku: "MAT-BEEF-LEAN" },
  });
  const matCarton = await prisma.material.upsert({
    where: { sku: "MAT-CARTON-5KG" },
    update: {},
    create: { name: "5kg Export Carton", description: "Double-wall corrugated export carton", unit: "piece", costPerUnit: 0.45, currency: "USD", supplier: "SPPL Packaging", sku: "MAT-CARTON-5KG" },
  });

  // Assign demo supplier to salmon + tilapia materials
  for (const matId of [matSalmon.id, matTilapia.id, matFishOil.id]) {
    await prisma.supplierMaterial.upsert({
      where: { supplierId_materialId: { supplierId: supplier.id, materialId: matId } },
      update: {},
      create: { supplierId: supplier.id, materialId: matId },
    });
  }

  console.log("✓ Materials created");

  // ── 4. PRODUCTS ───────────────────────────────────────────────
  const slugify = (t: string) => t.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "");

  const productData = [
    {
      name: "Salmon Fillet (IQF)", slug: slugify("Salmon Fillet IQF"),
      description: "Individually quick-frozen Atlantic salmon fillets, skin-off, export-quality.",
      sku: "PRD-SALMON-IQF", categoryId: catFish.id, markupPercent: 25,
      minOrderQty: 100, unit: "kg", stock: 5000, isFeatured: true,
      materials: [
        { materialId: matSalmon.id, quantityPerUnit: 1.3, notes: "1.3 kg raw per 1 kg fillet" },
        { materialId: matCarton.id, quantityPerUnit: 0.2, notes: "1 carton per 5 kg" },
      ],
    },
    {
      name: "Tilapia Fillet (Fresh)", slug: slugify("Tilapia Fillet Fresh"),
      description: "Farm-raised fresh tilapia fillets, boneless, skin-on. HACCP certified.",
      sku: "PRD-TILAPIA-FRESH", categoryId: catFish.id, markupPercent: 22,
      minOrderQty: 50, unit: "kg", stock: 8000, isFeatured: false,
      materials: [
        { materialId: matTilapia.id, quantityPerUnit: 1.5 },
        { materialId: matCarton.id, quantityPerUnit: 0.2 },
      ],
    },
    {
      name: "Premium Fish Oil", slug: slugify("Premium Fish Oil"),
      description: "Refined omega-3 fish oil, aquaculture & pharmaceutical grade.",
      sku: "PRD-FISH-OIL-REF", categoryId: catMeal.id, markupPercent: 30,
      minOrderQty: 200, unit: "litre", stock: 10000, isFeatured: true,
      materials: [{ materialId: matFishOil.id, quantityPerUnit: 1.05 }],
    },
    {
      name: "High-Protein Fish Meal", slug: slugify("High Protein Fish Meal"),
      description: "65% protein fish meal powder. Ideal for poultry & aquaculture.",
      sku: "PRD-FISH-MEAL-65", categoryId: catMeal.id, markupPercent: 28,
      minOrderQty: 500, unit: "kg", stock: 25000, isFeatured: false,
      materials: [
        { materialId: matFishMeal.id, quantityPerUnit: 1.02 },
        { materialId: matCarton.id, quantityPerUnit: 0.04 },
      ],
    },
    {
      name: "Halal Beef Mince (Frozen)", slug: slugify("Halal Beef Mince Frozen"),
      description: "Certified halal lean beef mince, 80/20 ratio, vacuum-packed, export certified.",
      sku: "PRD-BEEF-MINCE-FRZ", categoryId: catMeat.id, markupPercent: 20,
      minOrderQty: 100, unit: "kg", stock: 3000, isFeatured: true,
      materials: [
        { materialId: matBeef.id, quantityPerUnit: 1.1 },
        { materialId: matCarton.id, quantityPerUnit: 0.2 },
      ],
    },
    {
      name: "Export Corrugated Carton (5kg)", slug: slugify("Export Corrugated Carton 5kg"),
      description: "Double-wall corrugated carton, moisture-resistant, custom printing available.",
      sku: "PRD-CARTON-5KG-EXP", categoryId: catPackaging.id, markupPercent: 40,
      minOrderQty: 1000, unit: "piece", stock: 50000, isFeatured: false,
      materials: [{ materialId: matCarton.id, quantityPerUnit: 1 }],
    },
  ];

  for (const p of productData) {
    const { materials, ...fields } = p;
    const existing = await prisma.product.findUnique({ where: { sku: fields.sku } });
    if (!existing) {
      await prisma.product.create({
        data: { ...fields, materials: { create: materials } },
      });
    }
  }

  // Recalculate all prices
  const allProducts = await prisma.product.findMany({ select: { id: true } });
  for (const { id } of allProducts) {
    const prod = await prisma.product.findUnique({
      where: { id }, include: { materials: { include: { material: true } } },
    });
    if (!prod) continue;
    let mc = 0;
    for (const pm of prod.materials) mc += pm.material.costPerUnit * pm.quantityPerUnit;
    const fp = mc * (1 + prod.markupPercent / 100);
    await prisma.product.update({
      where: { id },
      data: { materialCost: parseFloat(mc.toFixed(4)), finalPrice: parseFloat(fp.toFixed(4)) },
    });
  }

  console.log("✓ Products seeded & prices calculated");

  // ── 5. SETTINGS ───────────────────────────────────────────────
  const settings = [
    { key: "site_name",               value: "Seven Oceans Group Portal", label: "Site Name" },
    { key: "default_currency",        value: "USD",                        label: "Default Currency" },
    { key: "negotiation_expiry_days", value: "3",                          label: "Negotiation Expiry (days)" },
    { key: "whatsapp_number",         value: "8801XXXXXXXXX",              label: "WhatsApp Number (no + or spaces)" },
    { key: "price_update_day",        value: "Monday",                     label: "Weekly Price Update Day" },
  ];

  for (const s of settings) {
    await prisma.setting.upsert({ where: { key: s.key }, update: {}, create: s });
  }

  console.log("✓ Settings created");
  console.log("\n🎉 Seed complete!\n");
  console.log("─────────────────────────────────────────");
  console.log("Demo accounts:");
  console.log("  Super Admin:  superadmin@7og.co  /  Admin@1234");
  console.log("  Admin:        admin@7og.co        /  Admin@1234");
  console.log("  Customer:     buyer@acme.com      /  Customer@1234");
  console.log("  Supplier:     supplier@nordsea.com / Supplier@1234");
  console.log("─────────────────────────────────────────\n");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());

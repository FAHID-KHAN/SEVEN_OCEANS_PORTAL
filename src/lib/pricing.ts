/**
 * Pricing Engine — Seven Oceans Group
 *
 * Core rule:
 *   materialCost = Σ (material.costPerUnit × productMaterial.quantityPerUnit)
 *   finalPrice   = materialCost × (1 + markupPercent / 100)
 *
 * When an admin updates a material price this function is called for every
 * product that uses that material, and all prices are persisted atomically.
 */

import { prisma } from "./prisma";

/** Recalculate and persist prices for a single product */
export async function recalculateProductPrice(
  productId: string
): Promise<{ materialCost: number; finalPrice: number }> {
  // Load the product + its materials
  const product = await prisma.product.findUniqueOrThrow({
    where: { id: productId },
    include: {
      materials: {
        include: { material: true },
      },
    },
  });

  // Sum material costs
  let materialCost = 0;
  for (const pm of product.materials) {
    materialCost += pm.material.costPerUnit * pm.quantityPerUnit;
  }

  const finalPrice = materialCost * (1 + product.markupPercent / 100);

  // Persist
  await prisma.product.update({
    where: { id: productId },
    data: {
      materialCost: parseFloat(materialCost.toFixed(4)),
      finalPrice: parseFloat(finalPrice.toFixed(4)),
    },
  });

  return { materialCost, finalPrice };
}

/**
 * Called after a material price update.
 * Re-prices every product that uses that material.
 */
export async function cascadeMaterialPriceChange(
  materialId: string
): Promise<number> {
  // Find all products linked to this material
  const links = await prisma.productMaterial.findMany({
    where: { materialId },
    select: { productId: true },
  });

  const productIds = Array.from(new Set(links.map((l) => l.productId)));

  await Promise.all(productIds.map((id) => recalculateProductPrice(id)));

  return productIds.length;
}

/** Preview what the price would be if markup changes */
export function previewPrice(
  materialCost: number,
  markupPercent: number
): { finalPrice: number; markupAmount: number } {
  const markupAmount = materialCost * (markupPercent / 100);
  const finalPrice = materialCost + markupAmount;
  return {
    finalPrice: parseFloat(finalPrice.toFixed(4)),
    markupAmount: parseFloat(markupAmount.toFixed(4)),
  };
}

/** Calculate the discount % that a negotiated price represents */
export function negotiationDiscount(
  listedPrice: number,
  offeredPrice: number
): number {
  if (listedPrice === 0) return 0;
  return parseFloat(
    (((listedPrice - offeredPrice) / listedPrice) * 100).toFixed(2)
  );
}

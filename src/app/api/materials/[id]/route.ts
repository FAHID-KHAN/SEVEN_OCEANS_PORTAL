import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { cascadeMaterialPriceChange } from "@/lib/pricing";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  unit: z.string().optional(),
  costPerUnit: z.number().positive().optional(),
  currency: z.string().optional(),
  supplier: z.string().optional(),
  notes: z.string().optional(),    // for price history
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const material = await prisma.material.findUnique({
      where: { id },
      include: {
        products: {
          include: { product: { select: { id: true, name: true, finalPrice: true } } },
        },
        priceHistory: {
          orderBy: { createdAt: "desc" },
          take: 20,
          include: { updatedBy: { select: { name: true, email: true } } },
        },
      },
    });

    if (!material) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(material);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const data = updateSchema.parse(body);

    const existing = await prisma.material.findUnique({
      where: { id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // If cost changed, record price history
    let affectedProducts = 0;
    if (data.costPerUnit !== undefined && data.costPerUnit !== existing.costPerUnit) {
      await prisma.materialPriceHistory.create({
        data: {
          materialId: id,
          oldPrice: existing.costPerUnit,
          newPrice: data.costPerUnit,
          notes: data.notes,
          updatedById: session.user.id,
        },
      });

      // Cascade price update to all linked products
      affectedProducts = await cascadeMaterialPriceChange(id);
    }

    const { notes, ...updateData } = data;
    const material = await prisma.material.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ material, affectedProducts });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user || session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.material.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

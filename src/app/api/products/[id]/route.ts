import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { recalculateProductPrice } from "@/lib/pricing";

const updateSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  sku: z.string().optional(),
  categoryId: z.string().optional(),
  markupPercent: z.number().min(0).optional(),
  minOrderQty: z.number().positive().optional(),
  unit: z.string().optional(),
  stock: z.number().min(0).optional(),
  imageUrls: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "OUT_OF_STOCK"]).optional(),
  materials: z
    .array(
      z.object({
        materialId: z.string(),
        quantityPerUnit: z.number().positive(),
        notes: z.string().optional(),
      })
    )
    .optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        materials: {
          include: { material: true },
        },
      },
    });

    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(product);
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
    const { materials, ...data } = updateSchema.parse(body);

    // Update product fields
    await prisma.product.update({
      where: { id },
      data,
    });

    // Replace materials if provided
    if (materials !== undefined) {
      await prisma.productMaterial.deleteMany({ where: { productId: id } });
      if (materials.length > 0) {
        await prisma.productMaterial.createMany({
          data: materials.map((m) => ({
            productId: id,
            materialId: m.materialId,
            quantityPerUnit: m.quantityPerUnit,
            notes: m.notes,
          })),
        });
      }
      await recalculateProductPrice(id);
    } else if (data.markupPercent !== undefined) {
      // Markup changed → recalculate
      await recalculateProductPrice(id);
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true, materials: { include: { material: true } } },
    });

    return NextResponse.json(product);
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
    if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.product.update({
      where: { id },
      data: { status: "INACTIVE" },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

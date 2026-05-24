import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const createSchema = z.object({
  materialId: z.string(),
  bidPrice:   z.number().positive(),
  notes:      z.string().optional(),
});

/** GET /api/supplier/bids — all bids by this supplier */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "SUPPLIER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const bids = await prisma.supplierBid.findMany({
      where: { supplierId: session.user.id },
      include: {
        material: { select: { id: true, name: true, unit: true, costPerUnit: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ bids });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/** POST /api/supplier/bids — submit a new price bid */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "SUPPLIER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const data = createSchema.parse(body);

    // Ensure this supplier is assigned to the material
    const assignment = await prisma.supplierMaterial.findUnique({
      where: { supplierId_materialId: { supplierId: session.user.id, materialId: data.materialId } },
    });
    if (!assignment) {
      return NextResponse.json({ error: "You are not assigned to this material" }, { status: 403 });
    }

    const bid = await prisma.supplierBid.create({
      data: {
        supplierId: session.user.id,
        materialId: data.materialId,
        bidPrice:   data.bidPrice,
        notes:      data.notes,
        status:     "PENDING",
      },
      include: {
        material: { select: { id: true, name: true, unit: true, costPerUnit: true } },
      },
    });

    return NextResponse.json(bid, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

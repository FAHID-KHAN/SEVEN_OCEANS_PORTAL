import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

/** GET /api/admin/suppliers — list all supplier users with their assigned materials */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const suppliers = await prisma.user.findMany({
      where: { role: "SUPPLIER", isActive: true },
      select: {
        id: true, name: true, email: true, company: true, phone: true, country: true, createdAt: true,
        suppliedMaterials: {
          include: { material: { select: { id: true, name: true, unit: true, costPerUnit: true } } },
        },
        bids: {
          where: { status: "PENDING" },
          select: { id: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ suppliers });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/** POST /api/admin/suppliers — assign a material to a supplier */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { supplierId, materialId, action } = await req.json();

    if (action === "assign") {
      await prisma.supplierMaterial.upsert({
        where: { supplierId_materialId: { supplierId, materialId } },
        update: {},
        create: { supplierId, materialId },
      });
      return NextResponse.json({ success: true, action: "assigned" });
    } else if (action === "unassign") {
      await prisma.supplierMaterial.delete({
        where: { supplierId_materialId: { supplierId, materialId } },
      });
      return NextResponse.json({ success: true, action: "unassigned" });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

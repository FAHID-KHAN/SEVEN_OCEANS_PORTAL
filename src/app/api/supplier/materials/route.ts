import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

/** GET /api/supplier/materials — materials assigned to the logged-in supplier */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "SUPPLIER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const assignments = await prisma.supplierMaterial.findMany({
      where: { supplierId: session.user.id },
      include: {
        material: {
          include: {
            products: {
              include: {
                product: {
                  select: { id: true, name: true, slug: true, finalPrice: true, unit: true, status: true },
                },
              },
            },
            bids: {
              where: { supplierId: session.user.id },
              orderBy: { createdAt: "desc" },
              take: 5,
            },
          },
        },
      },
      orderBy: { assignedAt: "desc" },
    });

    return NextResponse.json({ materials: assignments.map((a) => ({ ...a.material, assignedAt: a.assignedAt })) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

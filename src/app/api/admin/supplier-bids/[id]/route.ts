import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { cascadeMaterialPriceChange } from "@/lib/pricing";

/** POST /api/admin/supplier-bids/:id — approve or reject a bid */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { action } = await req.json() as { action: "approve" | "reject" };

    const bid = await prisma.supplierBid.findUnique({
      where: { id },
      include: { material: true },
    });
    if (!bid) return NextResponse.json({ error: "Bid not found" }, { status: 404 });
    if (bid.status !== "PENDING") {
      return NextResponse.json({ error: "Bid already reviewed" }, { status: 400 });
    }

    if (action === "approve") {
      // 1. Mark bid approved
      await prisma.supplierBid.update({
        where: { id },
        data: { status: "APPROVED", reviewedAt: new Date(), reviewedById: session.user.id },
      });

      // 2. Log price history
      await prisma.materialPriceHistory.create({
        data: {
          materialId:  bid.materialId,
          oldPrice:    bid.material.costPerUnit,
          newPrice:    bid.bidPrice,
          notes:       `Supplier bid approved (bid #${id})`,
          updatedById: session.user.id,
        },
      });

      // 3. Update material cost
      await prisma.material.update({
        where: { id: bid.materialId },
        data: { costPerUnit: bid.bidPrice },
      });

      // 4. Cascade to all linked products
      const affected = await cascadeMaterialPriceChange(bid.materialId);

      return NextResponse.json({ status: "approved", affectedProducts: affected });
    } else {
      await prisma.supplierBid.update({
        where: { id },
        data: { status: "REJECTED", reviewedAt: new Date(), reviewedById: session.user.id },
      });
      return NextResponse.json({ status: "rejected" });
    }
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

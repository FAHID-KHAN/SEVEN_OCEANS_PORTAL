import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const messageSchema = z.object({
  action: z.enum(["message", "counter", "accept", "reject"]),
  message: z.string().min(1),
  priceOffer: z.number().positive().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const negotiation = await prisma.negotiation.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, name: true, email: true, company: true } },
        product: {
          select: {
            id: true, name: true, imageUrls: true, unit: true,
            finalPrice: true, materialCost: true,
          },
        },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!negotiation) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const isAdmin = ["ADMIN","SUPER_ADMIN"].includes(session.user.role);
    if (!isAdmin && negotiation.customerId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(negotiation);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { action, message, priceOffer } = messageSchema.parse(body);

    const negotiation = await prisma.negotiation.findUnique({
      where: { id },
    });
    if (!negotiation) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const isAdmin = ["ADMIN","SUPER_ADMIN"].includes(session.user.role);
    if (!isAdmin && negotiation.customerId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!["PENDING","COUNTER_OFFERED"].includes(negotiation.status)) {
      return NextResponse.json({ error: "Negotiation is closed" }, { status: 400 });
    }

    let newStatus = negotiation.status;
    const updateData: Record<string, unknown> = {};

    if (action === "counter") {
      if (!isAdmin) return NextResponse.json({ error: "Only admins can counter" }, { status: 403 });
      if (!priceOffer) return NextResponse.json({ error: "priceOffer required for counter" }, { status: 400 });
      newStatus = "COUNTER_OFFERED";
      updateData.counterPrice = priceOffer;
      updateData.status = "COUNTER_OFFERED";
    } else if (action === "accept") {
      const acceptedPrice = isAdmin
        ? (negotiation.counterPrice ?? negotiation.requestedPrice)
        : (negotiation.counterPrice ?? negotiation.requestedPrice);
      newStatus = "ACCEPTED";
      updateData.status = "ACCEPTED";
      updateData.finalPrice = acceptedPrice;
    } else if (action === "reject") {
      newStatus = "REJECTED";
      updateData.status = "REJECTED";
    } else {
      // Regular message — customer can also counter with a new price
      if (priceOffer && !isAdmin) {
        updateData.requestedPrice = priceOffer;
        newStatus = "PENDING";
        updateData.status = "PENDING";
      }
    }

    const [updated] = await prisma.$transaction([
      prisma.negotiation.update({
        where: { id },
        data: updateData,
        include: {
          messages: { orderBy: { createdAt: "asc" } },
          product: { select: { name: true } },
          customer: { select: { name: true, email: true } },
        },
      }),
      prisma.negotiationMessage.create({
        data: {
          negotiationId: id,
          senderId: session.user.id,
          senderRole: isAdmin ? "ADMIN" : "CUSTOMER",
          message,
          priceOffer,
        },
      }),
    ]);

    return NextResponse.json(updated);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

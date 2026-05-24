import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { generateOrderNumber } from "@/lib/utils";

const createSchema = z.object({
  shippingAddress: z.string().min(10),
  billingAddress: z.string().optional(),
  notes: z.string().optional(),
  negotiationId: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;
    const status = searchParams.get("status");
    const isAdmin = ["ADMIN", "SUPER_ADMIN"].includes(session.user.role);

    const where: Record<string, unknown> = {};
    if (!isAdmin) where.customerId = session.user.id;
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { id: true, name: true, email: true, company: true } },
          items: { include: { product: { select: { id: true, name: true, imageUrls: true } } } },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const data = createSchema.parse(body);

    // Load cart
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // If from a negotiation, use negotiated price for that product
    let negotiation = null;
    if (data.negotiationId) {
      negotiation = await prisma.negotiation.findUnique({
        where: { id: data.negotiationId, customerId: session.user.id, status: "ACCEPTED" },
      });
      if (!negotiation) {
        return NextResponse.json({ error: "Invalid negotiation" }, { status: 400 });
      }
    }

    const orderItems = cartItems.map((ci) => {
      const useNegotiatedPrice =
        negotiation &&
        ci.productId === negotiation.productId &&
        negotiation.finalPrice !== null;
      const unitPrice = useNegotiatedPrice
        ? (negotiation!.finalPrice as number)
        : ci.product.finalPrice;
      return {
        productId: ci.productId,
        quantity: ci.quantity,
        unitPrice,
        totalPrice: ci.quantity * unitPrice,
      };
    });

    const subtotal = orderItems.reduce((s, i) => s + i.totalPrice, 0);

    const order = await prisma.$transaction(async (tx) => {
      const o = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerId: session.user.id,
          subtotal,
          totalAmount: subtotal, // shipping fee can be added
          shippingAddress: data.shippingAddress,
          billingAddress: data.billingAddress,
          notes: data.notes,
          negotiationId: data.negotiationId,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: { include: { product: true } },
        },
      });

      // Reduce stock
      for (const item of orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // Clear cart
      await tx.cartItem.deleteMany({ where: { userId: session.user.id } });

      // Mark negotiation converted
      if (negotiation) {
        await tx.negotiation.update({
          where: { id: negotiation.id },
          data: { status: "CONVERTED" },
        });
      }

      return o;
    });

    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

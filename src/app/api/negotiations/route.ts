import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const createSchema = z.object({
  productId: z.string(),
  quantity: z.number().positive(),
  requestedPrice: z.number().positive(),
  message: z.string().min(10),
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
    const isAdmin = ["ADMIN","SUPER_ADMIN"].includes(session.user.role);

    const where: Record<string, unknown> = {};
    if (!isAdmin) where.customerId = session.user.id;
    if (status) where.status = status;

    const [negotiations, total] = await Promise.all([
      prisma.negotiation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { id: true, name: true, email: true, company: true } },
          product: { select: { id: true, name: true, imageUrls: true, unit: true, finalPrice: true } },
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      }),
      prisma.negotiation.count({ where }),
    ]);

    return NextResponse.json({
      negotiations,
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

    // Get current product price
    const product = await prisma.product.findUnique({
      where: { id: data.productId, status: "ACTIVE" },
    });
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    if (data.requestedPrice >= product.finalPrice) {
      return NextResponse.json(
        { error: "Requested price must be lower than listed price" },
        { status: 400 }
      );
    }

    // Check if an open negotiation already exists
    const existing = await prisma.negotiation.findFirst({
      where: {
        customerId: session.user.id,
        productId: data.productId,
        status: { in: ["PENDING", "COUNTER_OFFERED"] },
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: "You already have an active negotiation for this product" },
        { status: 409 }
      );
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 3); // 3-day expiry

    const negotiation = await prisma.negotiation.create({
      data: {
        customerId: session.user.id,
        productId: data.productId,
        quantity: data.quantity,
        listedPrice: product.finalPrice,
        requestedPrice: data.requestedPrice,
        expiresAt,
        messages: {
          create: {
            senderId: session.user.id,
            senderRole: "CUSTOMER",
            message: data.message,
            priceOffer: data.requestedPrice,
          },
        },
      },
      include: {
        product: { select: { name: true, imageUrls: true } },
        messages: true,
      },
    });

    return NextResponse.json(negotiation, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { recalculateProductPrice } from "@/lib/pricing";
import { slugify } from "@/lib/utils";

const materialSchema = z.object({
  materialId: z.string(),
  quantityPerUnit: z.number().positive(),
  notes: z.string().optional(),
});

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  sku: z.string().min(1),
  categoryId: z.string(),
  markupPercent: z.number().min(0).default(20),
  minOrderQty: z.number().positive().default(1),
  unit: z.string().default("kg"),
  stock: z.number().min(0).default(0),
  imageUrls: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  isFeatured: z.boolean().default(false),
  materials: z.array(materialSchema).default([]),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("q") || "";
    const slug = searchParams.get("slug") || "";          // exact slug lookup
    const category = searchParams.get("category") || "";
    const featured = searchParams.get("featured") === "true";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const skip = (page - 1) * limit;

    // Admins see all, customers only see ACTIVE
    const session = await auth();
    const isAdmin =
      session?.user?.role === "ADMIN" || session?.user?.role === "SUPER_ADMIN";

    const where: Record<string, unknown> = {};
    if (!isAdmin) where.status = "ACTIVE";
    if (slug) {
      // Exact slug match — used by product detail page
      where.slug = slug;
    } else {
      if (featured) where.isFeatured = true;
      if (category) where.category = { slug: category };
      if (search) {
        where.OR = [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { tags: { has: search } },
        ];
      }
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        include: {
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { orderItems: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      products,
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
    if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const data = createSchema.parse(body);
    const { materials, ...productData } = data;

    const product = await prisma.product.create({
      data: {
        ...productData,
        slug: slugify(data.name) + "-" + Date.now(),
        materials: {
          create: materials.map((m) => ({
            materialId: m.materialId,
            quantityPerUnit: m.quantityPerUnit,
            notes: m.notes,
          })),
        },
      },
    });

    // Calculate initial price
    if (materials.length > 0) {
      await recalculateProductPrice(product.id);
    }

    const updated = await prisma.product.findUnique({
      where: { id: product.id },
      include: { category: true, materials: { include: { material: true } } },
    });

    return NextResponse.json(updated, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

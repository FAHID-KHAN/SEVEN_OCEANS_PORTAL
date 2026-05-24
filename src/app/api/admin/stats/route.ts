import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || !["ADMIN","SUPER_ADMIN"].includes(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalCustomers,
      newCustomersThisMonth,
      totalOrders,
      ordersThisMonth,
      pendingOrders,
      totalRevenue,
      revenueThisMonth,
      pendingNegotiations,
      activeProducts,
      lowStockProducts,
      recentOrders,
      revenueByMonth,
      topProducts,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.user.count({ where: { role: "CUSTOMER", createdAt: { gte: startOfMonth } } }),
      prisma.order.count(),
      prisma.order.count({ where: { createdAt: { gte: startOfMonth } } }),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.aggregate({ _sum: { totalAmount: true }, where: { paymentStatus: "PAID" } }),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { paymentStatus: "PAID", createdAt: { gte: startOfMonth } },
      }),
      prisma.negotiation.count({ where: { status: "PENDING" } }),
      prisma.product.count({ where: { status: "ACTIVE" } }),
      prisma.product.count({ where: { status: "ACTIVE", stock: { lt: 50 } } }),

      // Recent orders
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { name: true, company: true } },
          items: { take: 1, include: { product: { select: { name: true } } } },
        },
      }),

      // Revenue last 6 months (raw aggregation per month)
      prisma.$queryRaw<{ month: string; revenue: number }[]>`
        SELECT
          TO_CHAR(DATE_TRUNC('month', "createdAt"), 'Mon YY') AS month,
          COALESCE(SUM("totalAmount"), 0) AS revenue
        FROM "Order"
        WHERE "paymentStatus" = 'PAID'
          AND "createdAt" >= NOW() - INTERVAL '6 months'
        GROUP BY DATE_TRUNC('month', "createdAt")
        ORDER BY DATE_TRUNC('month', "createdAt")
      `,

      // Top 5 products by revenue
      prisma.orderItem.groupBy({
        by: ["productId"],
        _sum: { totalPrice: true, quantity: true },
        orderBy: { _sum: { totalPrice: "desc" } },
        take: 5,
      }),
    ]);

    // Enrich top products
    const enriched = await Promise.all(
      topProducts.map(async (tp) => {
        const p = await prisma.product.findUnique({
          where: { id: tp.productId },
          select: { name: true, unit: true },
        });
        return {
          productId: tp.productId,
          name: p?.name,
          unit: p?.unit,
          totalRevenue: tp._sum.totalPrice,
          totalQty: tp._sum.quantity,
        };
      })
    );

    return NextResponse.json({
      customers: {
        total: totalCustomers,
        newThisMonth: newCustomersThisMonth,
      },
      orders: {
        total: totalOrders,
        thisMonth: ordersThisMonth,
        pending: pendingOrders,
      },
      revenue: {
        total: totalRevenue._sum.totalAmount ?? 0,
        thisMonth: revenueThisMonth._sum.totalAmount ?? 0,
      },
      negotiations: {
        pending: pendingNegotiations,
      },
      products: {
        active: activeProducts,
        lowStock: lowStockProducts,
      },
      recentOrders,
      revenueByMonth,
      topProducts: enriched,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

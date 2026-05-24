"use client";

import { useQuery } from "@tanstack/react-query";
import { ShoppingCart, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";

const statusColors: Record<string, "warning" | "info" | "success" | "destructive" | "secondary" | "outline"> = {
  PENDING: "warning", CONFIRMED: "info", PROCESSING: "info",
  SHIPPED: "secondary", DELIVERED: "success", CANCELLED: "destructive",
};

export default function OrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["my-orders-list"],
    queryFn: async () => {
      const r = await fetch("/api/orders?limit=50");
      return r.json();
    },
  });

  const orders = data?.orders ?? [];

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>

      {isLoading && <div className="text-center py-8 text-gray-400">Loading…</div>}

      {!isLoading && orders.length === 0 && (
        <div className="text-center py-16">
          <ShoppingCart size={48} className="mx-auto mb-4 text-gray-200" />
          <p className="text-gray-500 mb-4">No orders yet</p>
          <Button asChild><Link href="/products">Start Shopping</Link></Button>
        </div>
      )}

      {orders.map((o: {
        id: string; orderNumber: string; totalAmount: number;
        status: string; paymentStatus: string; createdAt: string;
        items: { product: { name: string; imageUrls: string[] } }[];
      }) => (
        <Link key={o.id} href={`/orders/${o.id}`}>
          <Card className="hover:shadow-md transition-shadow cursor-pointer mb-3">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                {o.items[0]?.product?.imageUrls?.[0] ? (
                  <img src={o.items[0].product.imageUrls[0]} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gray-100" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">
                  {o.items.slice(0,2).map(i => i.product.name).join(", ")}
                  {o.items.length > 2 && ` +${o.items.length-2} more`}
                </p>
                <p className="text-xs text-gray-400">{o.orderNumber} · {formatDate(o.createdAt)}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold">{formatCurrency(o.totalAmount)}</p>
                <Badge variant={statusColors[o.status] ?? "outline"} className="text-xs mt-1">
                  {o.status}
                </Badge>
              </div>
              <ArrowRight size={16} className="text-gray-400" />
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}

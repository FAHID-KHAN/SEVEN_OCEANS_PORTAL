"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { ShoppingCart, Handshake, Package, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";

export default function CustomerDashboard() {
  const { data: session } = useSession();

  const { data: ordersData } = useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const r = await fetch("/api/orders?limit=5");
      return r.json();
    },
  });

  const { data: negoData } = useQuery({
    queryKey: ["my-negotiations"],
    queryFn: async () => {
      const r = await fetch("/api/negotiations?limit=5");
      return r.json();
    },
  });

  const orders = ordersData?.orders ?? [];
  const negotiations = negoData?.negotiations ?? [];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-brand-600 to-brand-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold">Welcome back, {session?.user?.name?.split(" ")[0]}!</h1>
        <p className="text-brand-100 mt-1">Browse our products and place orders directly.</p>
        <Link href="/products">
          <Button variant="secondary" className="mt-4 bg-white text-brand-700 hover:bg-brand-50">
            Browse Products <ArrowRight size={16} className="ml-2" />
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-blue-50 rounded-lg"><ShoppingCart size={20} className="text-blue-600" /></div>
            <div>
              <p className="text-2xl font-bold">{ordersData?.pagination?.total ?? 0}</p>
              <p className="text-sm text-gray-500">Total Orders</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-orange-50 rounded-lg"><Handshake size={20} className="text-orange-600" /></div>
            <div>
              <p className="text-2xl font-bold">{negoData?.pagination?.total ?? 0}</p>
              <p className="text-sm text-gray-500">Negotiations</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-green-50 rounded-lg"><Package size={20} className="text-green-600" /></div>
            <div>
              <p className="text-2xl font-bold">
                {formatCurrency(
                  orders.reduce((s: number, o: { totalAmount: number }) => s + o.totalAmount, 0)
                )}
              </p>
              <p className="text-sm text-gray-500">Total Spent</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent orders + negotiations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <Link href="/orders" className="text-xs text-brand-600 hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {orders.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No orders yet</p>}
            {orders.map((o: { id: string; orderNumber: string; totalAmount: number; status: string; createdAt: string; items: { product: { name: string } }[] }) => (
              <Link key={o.id} href={`/orders/${o.id}`} className="flex items-center justify-between py-2 border-b last:border-0 hover:bg-gray-50 -mx-2 px-2 rounded">
                <div>
                  <p className="text-sm font-medium">{o.items[0]?.product.name}{o.items.length > 1 ? ` +${o.items.length-1}` : ""}</p>
                  <p className="text-xs text-gray-400">{o.orderNumber} · {formatDate(o.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{formatCurrency(o.totalAmount)}</p>
                  <Badge variant="outline" className="text-xs">{o.status}</Badge>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Active Negotiations</CardTitle>
            <Link href="/negotiations" className="text-xs text-brand-600 hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {negotiations.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No negotiations yet</p>}
            {negotiations.map((n: { id: string; product: { name: string }; requestedPrice: number; listedPrice: number; status: string }) => (
              <Link key={n.id} href={`/negotiations/${n.id}`} className="flex items-center justify-between py-2 border-b last:border-0 hover:bg-gray-50 -mx-2 px-2 rounded">
                <div>
                  <p className="text-sm font-medium">{n.product.name}</p>
                  <p className="text-xs text-gray-400">
                    {formatCurrency(n.requestedPrice)} vs {formatCurrency(n.listedPrice)}
                  </p>
                </div>
                <Badge variant={n.status === "ACCEPTED" ? "success" : n.status === "REJECTED" ? "destructive" : "warning"}>
                  {n.status}
                </Badge>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

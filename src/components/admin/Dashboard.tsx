"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Users, ShoppingCart, DollarSign, TrendingUp,
  Package, Handshake, AlertTriangle, ArrowUpRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar,
} from "recharts";

export function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const r = await fetch("/api/admin/stats");
      if (!r.ok) throw new Error("Failed to fetch stats");
      return r.json();
    },
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 rounded-xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    );
  }

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(data?.revenue?.total ?? 0),
      sub: `${formatCurrency(data?.revenue?.thisMonth ?? 0)} this month`,
      icon: DollarSign,
      color: "text-green-600 bg-green-50",
    },
    {
      title: "Total Orders",
      value: data?.orders?.total ?? 0,
      sub: `${data?.orders?.pending ?? 0} pending`,
      icon: ShoppingCart,
      color: "text-blue-600 bg-blue-50",
    },
    {
      title: "Customers",
      value: data?.customers?.total ?? 0,
      sub: `+${data?.customers?.newThisMonth ?? 0} this month`,
      icon: Users,
      color: "text-purple-600 bg-purple-50",
    },
    {
      title: "Negotiations",
      value: data?.negotiations?.pending ?? 0,
      sub: "Awaiting response",
      icon: Handshake,
      color: "text-orange-600 bg-orange-50",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <stat.icon size={16} />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Revenue — Last 6 Months</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={data?.revenueByMonth ?? []}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Area type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={2} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(data?.topProducts ?? []).map((p: { productId: string; name: string; totalRevenue: number; totalQty: number; unit: string }, i: number) => (
                <div key={p.productId} className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.totalQty} {p.unit}</p>
                  </div>
                  <p className="text-sm font-semibold text-green-600">
                    {formatCurrency(p.totalRevenue)}
                  </p>
                </div>
              ))}
              {(!data?.topProducts || data.topProducts.length === 0) && (
                <p className="text-sm text-gray-400 text-center py-4">No orders yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <a href="/admin/orders" className="text-xs text-brand-600 hover:underline flex items-center gap-1">
              View all <ArrowUpRight size={12} />
            </a>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(data?.recentOrders ?? []).map((o: { id: string; orderNumber: string; customer: { name: string; company: string }; totalAmount: number; status: string; createdAt: string; items: { product: { name: string } }[] }) => (
                <div key={o.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium">{o.customer.name}</p>
                    <p className="text-xs text-gray-500">{o.orderNumber} · {o.items[0]?.product.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{formatCurrency(o.totalAmount)}</p>
                    <OrderStatusBadge status={o.status} />
                  </div>
                </div>
              ))}
              {(!data?.recentOrders || data.recentOrders.length === 0) && (
                <p className="text-sm text-gray-400 text-center py-4">No recent orders</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle size={16} className="text-yellow-500" />
              Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(data?.products?.lowStock ?? 0) > 0 && (
              <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                <Package size={16} className="text-yellow-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">Low Stock</p>
                  <p className="text-xs text-yellow-700">{data.products.lowStock} product(s) below 50 units</p>
                </div>
              </div>
            )}
            {(data?.orders?.pending ?? 0) > 0 && (
              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                <ShoppingCart size={16} className="text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Pending Orders</p>
                  <p className="text-xs text-blue-700">{data.orders.pending} order(s) awaiting confirmation</p>
                </div>
              </div>
            )}
            {(data?.negotiations?.pending ?? 0) > 0 && (
              <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
                <Handshake size={16} className="text-orange-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-orange-800">Open Negotiations</p>
                  <p className="text-xs text-orange-700">{data.negotiations.pending} customer(s) awaiting reply</p>
                </div>
              </div>
            )}
            {(data?.products?.lowStock ?? 0) === 0 &&
              (data?.orders?.pending ?? 0) === 0 &&
              (data?.negotiations?.pending ?? 0) === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">All clear ✓</p>
              )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    PENDING: "warning",
    CONFIRMED: "info",
    PROCESSING: "info",
    SHIPPED: "secondary",
    DELIVERED: "success",
    CANCELLED: "destructive",
  };
  return (
    <Badge variant={(map[status] as "warning" | "info" | "secondary" | "success" | "destructive") ?? "outline"} className="text-xs">
      {status}
    </Badge>
  );
}

"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency, formatDate } from "@/lib/utils";

const ORDER_STATUSES = ["PENDING","CONFIRMED","PROCESSING","SHIPPED","DELIVERED","CANCELLED"];

const statusColors: Record<string, "warning" | "info" | "success" | "destructive" | "secondary" | "outline"> = {
  PENDING: "warning",
  CONFIRMED: "info",
  PROCESSING: "info",
  SHIPPED: "secondary",
  DELIVERED: "success",
  CANCELLED: "destructive",
};

export function OrdersManager() {
  const [statusFilter, setStatusFilter] = useState("");
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-orders", statusFilter],
    queryFn: async () => {
      const url = `/api/orders?limit=50${statusFilter ? `&status=${statusFilter}` : ""}`;
      const r = await fetch(url);
      return r.json();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const r = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      toast({ title: "Order status updated" });
    },
    onError: () => toast({ title: "Update failed", variant: "destructive" }),
  });

  const orders = data?.orders ?? [];

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setStatusFilter("")}
          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
            !statusFilter ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          All
        </button>
        {ORDER_STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              statusFilter === s ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
                  <th className="text-left px-4 py-3">Order #</th>
                  <th className="text-left px-4 py-3">Customer</th>
                  <th className="text-left px-4 py-3">Items</th>
                  <th className="text-right px-4 py-3">Total</th>
                  <th className="text-center px-4 py-3">Payment</th>
                  <th className="text-center px-4 py-3">Status</th>
                  <th className="text-right px-4 py-3">Date</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr><td colSpan={8} className="py-8 text-center text-gray-400">Loading...</td></tr>
                )}
                {orders.map((o: {
                  id: string; orderNumber: string;
                  customer: { name: string; email: string; company: string };
                  items: { product: { name: string } }[];
                  totalAmount: number; paymentStatus: string; status: string; createdAt: string;
                }) => (
                  <tr key={o.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs font-medium">{o.orderNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{o.customer.name}</p>
                      <p className="text-xs text-gray-400">{o.customer.company || o.customer.email}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {o.items.slice(0, 2).map((i) => i.product.name).join(", ")}
                      {o.items.length > 2 && ` +${o.items.length - 2}`}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {formatCurrency(o.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant={o.paymentStatus === "PAID" ? "success" : "warning"}>
                        {o.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant={statusColors[o.status] ?? "outline"}>
                        {o.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500 text-xs">
                      {formatDate(o.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="text-xs border rounded px-2 py-1 bg-white"
                        value={o.status}
                        onChange={(e) => updateMutation.mutate({ id: o.id, status: e.target.value })}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
                {!isLoading && orders.length === 0 && (
                  <tr><td colSpan={8} className="py-8 text-center text-gray-400">No orders found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { ArrowLeft, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import Link from "next/link";

const STATUS_STEPS = ["PENDING","CONFIRMED","PROCESSING","SHIPPED","DELIVERED"];

export default function OrderDetailPage() {
  const params = useParams();

  const { data: order, isLoading } = useQuery({
    queryKey: ["order-detail", params.id],
    queryFn: async () => {
      const r = await fetch(`/api/orders/${params.id}`);
      return r.json();
    },
  });

  if (isLoading) return <div className="text-center py-12 text-gray-400">Loading…</div>;
  if (!order || order.error) return <div className="text-center py-12 text-gray-400">Order not found</div>;

  const currentStep = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href="/orders" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900">
        <ArrowLeft size={16} /> Back to Orders
      </Link>

      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-xl font-bold">Order #{order.orderNumber}</h1>
          <p className="text-gray-500 text-sm">{formatDateTime(order.createdAt)}</p>
        </div>
        <Badge variant={order.paymentStatus === "PAID" ? "success" : "warning"}>
          {order.paymentStatus}
        </Badge>
      </div>

      {/* Progress Tracker */}
      {order.status !== "CANCELLED" && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              {STATUS_STEPS.map((step, i) => (
                <div key={step} className="flex items-center flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                    i <= currentStep ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-400"
                  }`}>
                    {i < currentStep ? "✓" : i + 1}
                  </div>
                  <div className={`flex-1 h-1 mx-1 rounded ${i < currentStep ? "bg-brand-600" : "bg-gray-100"} ${i === STATUS_STEPS.length - 1 ? "hidden" : ""}`} />
                  <span className={`absolute mt-12 text-xs transform -translate-x-1/2 whitespace-nowrap ${i <= currentStep ? "text-brand-600 font-medium" : "text-gray-400"}`}>
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              {STATUS_STEPS.map((step, i) => (
                <span key={step} className={`text-xs ${i <= currentStep ? "text-brand-600 font-medium" : "text-gray-400"}`}>
                  {step}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Items */}
      <Card>
        <CardHeader><CardTitle className="text-base">Items Ordered</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {order.items.map((item: {
            id: string; quantity: number; unitPrice: number; totalPrice: number;
            product: { name: string; imageUrls: string[]; unit: string };
          }) => (
            <div key={item.id} className="flex items-center gap-4 py-2 border-b last:border-0">
              <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                {item.product.imageUrls?.[0] ? (
                  <img src={item.product.imageUrls[0]} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <Package size={20} />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium">{item.product.name}</p>
                <p className="text-sm text-gray-500">
                  {item.quantity} {item.product.unit} × {formatCurrency(item.unitPrice)}
                </p>
              </div>
              <p className="font-semibold">{formatCurrency(item.totalPrice)}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardContent className="p-5 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Discount</span>
              <span>-{formatCurrency(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-lg border-t pt-2">
            <span>Total</span>
            <span>{formatCurrency(order.totalAmount)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Shipping */}
      <Card>
        <CardHeader><CardTitle className="text-base">Shipping Address</CardTitle></CardHeader>
        <CardContent>
          <p className="text-gray-700 whitespace-pre-line">{order.shippingAddress}</p>
          {order.notes && <p className="text-sm text-gray-500 mt-2 italic">Note: {order.notes}</p>}
        </CardContent>
      </Card>
    </div>
  );
}

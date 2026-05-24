"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { CheckCircle, MapPin, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";

interface CheckoutForm {
  shippingAddress: string;
  billingAddress: string;
  notes: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { register, handleSubmit, formState: { errors } } = useForm<CheckoutForm>();

  const { data: cartData } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const r = await fetch("/api/cart");
      return r.json();
    },
  });

  const createOrder = useMutation({
    mutationFn: async (data: CheckoutForm) => {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) {
        const e = await r.json();
        throw new Error(e.error || "Order failed");
      }
      return r.json();
    },
    onSuccess: (order) => {
      toast({ title: "Order placed!", description: `Order ${order.orderNumber} confirmed.` });
      router.push(`/orders/${order.id}`);
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const items = cartData?.items ?? [];
  const total = cartData?.total ?? 0;

  const onSubmit = handleSubmit((data) => createOrder.mutate(data));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={onSubmit} className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin size={16} className="text-brand-600" /> Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                className="w-full border rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500"
                rows={3}
                placeholder="Full shipping address including city, country, postal code..."
                {...register("shippingAddress", { required: "Shipping address is required", minLength: 10 })}
              />
              {errors.shippingAddress && (
                <p className="text-xs text-red-500 mt-1">{errors.shippingAddress.message}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText size={16} className="text-brand-600" /> Additional Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                className="w-full border rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500"
                rows={2}
                placeholder="Any special instructions..."
                {...register("notes")}
              />
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" size="lg" disabled={createOrder.isPending || items.length === 0}>
            {createOrder.isPending ? "Placing Order…" : `Place Order — ${formatCurrency(total)}`}
          </Button>
        </form>

        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {items.map((item: {
              productId: string; quantity: number;
              product: { name: string; finalPrice: number; unit: string };
            }) => (
              <div key={item.productId} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {item.product.name} × {item.quantity} {item.product.unit}
                </span>
                <span className="font-medium">{formatCurrency(item.quantity * item.product.finalPrice)}</span>
              </div>
            ))}
            <div className="border-t pt-3 flex justify-between font-bold">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

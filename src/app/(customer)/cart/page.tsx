"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ShoppingCart, Trash2, ArrowRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

export default function CartPage() {
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const r = await fetch("/api/cart");
      return r.json();
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (productId: string) => {
      await fetch(`/api/cart?productId=${productId}`, { method: "DELETE" });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      toast({ title: "Item removed" });
    },
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  if (isLoading) return <div className="text-center py-12 text-gray-400">Loading cart…</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <ShoppingCart size={64} className="mx-auto mb-4 text-gray-200" />
          <p className="text-gray-500 mb-4">Your cart is empty</p>
          <Button asChild>
            <Link href="/products">Browse Products</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item: {
              productId: string; quantity: number; unitPrice: number;
              product: { name: string; imageUrls: string[]; unit: string; finalPrice: number; category: { name: string } };
            }) => (
              <Card key={item.productId}>
                <CardContent className="p-4 flex gap-4">
                  <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                    {item.product.imageUrls?.[0] ? (
                      <img src={item.product.imageUrls[0]} alt={item.product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <Package size={24} />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-xs text-gray-400">{item.product.category?.name}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {item.quantity} {item.product.unit} × {formatCurrency(item.product.finalPrice)}
                    </p>
                    {item.unitPrice !== item.product.finalPrice && (
                      <p className="text-xs text-orange-500">
                        Price updated since added to cart
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <p className="font-bold">{formatCurrency(item.quantity * item.product.finalPrice)}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-400 hover:text-red-600"
                      onClick={() => removeMutation.mutate(item.productId)}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Summary */}
          <div>
            <Card>
              <CardContent className="p-5 space-y-4">
                <h2 className="font-semibold text-lg">Order Summary</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({items.length} items)</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className="text-green-600">To be calculated</span>
                  </div>
                </div>
                <div className="border-t pt-3 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <Button className="w-full" asChild>
                  <Link href="/checkout">
                    Proceed to Checkout <ArrowRight size={16} className="ml-2" />
                  </Link>
                </Button>
                <Button variant="ghost" className="w-full text-sm" asChild>
                  <Link href="/products">Continue Shopping</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

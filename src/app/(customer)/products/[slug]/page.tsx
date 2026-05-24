"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ShoppingCart, Handshake, Package, ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { WhatsAppNegotiateButton } from "@/components/ui/whatsapp-negotiate";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const { toast } = useToast();
  const qc = useQueryClient();
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  // Fetch by exact slug
  const { data: productsData, isLoading: productLoading } = useQuery({
    queryKey: ["product-slug", slug],
    queryFn: async () => {
      const r = await fetch(`/api/products?slug=${encodeURIComponent(slug)}&limit=1`);
      return r.json();
    },
  });

  const product = productsData?.products?.[0];
  // Keep qty >= minOrderQty once product loads
  if (product && qty < product.minOrderQty) setQty(product.minOrderQty);

  const addToCart = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: qty }),
      });
      if (!r.ok) { const e = await r.json(); throw new Error(e.error); }
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      toast({ title: "Added to cart!" });
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const negotiate = useMutation({
    mutationFn: async (data: { requestedPrice: number; quantity: number; message: string }) => {
      const r = await fetch("/api/negotiations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, ...data }),
      });
      if (!r.ok) { const e = await r.json(); throw new Error(e.error); }
      return r.json();
    },
    onSuccess: () => {
      toast({ title: "Negotiation request sent!", description: "Admin will respond within 24h." });
      negoForm.reset();
      // Navigate customer to their negotiations list
      router.push("/negotiations");
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const negoForm = useForm<{ requestedPrice: string; quantity: string; message: string }>({
    defaultValues: { message: "" },
  });

  if (productLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-4 w-24 bg-gray-100 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-80 rounded-xl bg-gray-100" />
          <div className="space-y-4">
            <div className="h-6 bg-gray-100 rounded w-3/4" />
            <div className="h-10 bg-gray-100 rounded w-1/2" />
            <div className="h-4 bg-gray-100 rounded" />
            <div className="h-4 bg-gray-100 rounded w-5/6" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Package size={48} className="mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500">Product not found</p>
        </div>
      </div>
    );
  }

  const handleNegoSubmit = negoForm.handleSubmit((values) => {
    negotiate.mutate({
      requestedPrice: parseFloat(values.requestedPrice),
      quantity: parseFloat(values.quantity),
      message: values.message,
    });
  });

  return (
    <div className="space-y-6">
      <Link href="/products" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900">
        <ArrowLeft size={16} /> Back to Products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <div className="space-y-3">
          <div className="h-80 rounded-xl bg-gray-100 overflow-hidden">
            {product.imageUrls?.[activeImage] ? (
              <img
                src={product.imageUrls[activeImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                <Package size={64} />
              </div>
            )}
          </div>
          {product.imageUrls?.length > 1 && (
            <div className="flex gap-2">
              {product.imageUrls.map((url: string, i: number) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 ${i === activeImage ? "border-brand-600" : "border-transparent"}`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-4">
          <div>
            <Badge variant="outline" className="mb-2">{product.category?.name}</Badge>
            <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
            <p className="text-gray-600 mt-2">{product.description}</p>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900">{formatCurrency(product.finalPrice)}</span>
            <span className="text-gray-400">/{product.unit}</span>
          </div>

          <div className="flex gap-4 text-sm text-gray-600">
            <div><span className="font-medium">SKU:</span> {product.sku}</div>
            <div><span className="font-medium">Stock:</span> {product.stock} {product.unit}</div>
            <div><span className="font-medium">Min Order:</span> {product.minOrderQty} {product.unit}</div>
          </div>

          {/* Add to cart */}
          <div className="flex gap-3">
            <div className="flex items-center border rounded-lg overflow-hidden">
              <button
                onClick={() => setQty(Math.max(product.minOrderQty, qty - 1))}
                className="px-3 py-2 hover:bg-gray-50"
              >-</button>
              <span className="px-4 py-2 font-medium">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="px-3 py-2 hover:bg-gray-50">+</button>
            </div>
            <Button
              className="flex-1 bg-brand-900 hover:bg-brand-800"
              disabled={addToCart.isPending || product.stock < product.minOrderQty}
              onClick={() => addToCart.mutate()}
            >
              <ShoppingCart size={16} className="mr-2" />
              {addToCart.isPending ? "Adding…" : "Add to Cart"}
            </Button>
          </div>

          {/* Quick WhatsApp negotiate */}
          <WhatsAppNegotiateButton
            productName={product.name}
            currentPrice={product.finalPrice}
            unit={product.unit}
            userType="buyer"
            variant="outline"
            size="sm"
            className="w-full"
          />
        </div>
      </div>

      {/* Negotiation Form */}
      <Card id="negotiate" className="border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Handshake size={18} className="text-orange-500" />
            Negotiate Price
          </CardTitle>
          <p className="text-sm text-gray-500">
            Submit a price offer — our team typically responds within 24 hours.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleNegoSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Your Offered Price (per {product.unit})
                </label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder={`Listed: ${formatCurrency(product.finalPrice)}`}
                  {...negoForm.register("requestedPrice", { required: true, min: 0.01 })}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Quantity ({product.unit})</label>
                <Input
                  type="number"
                  placeholder={String(product.minOrderQty)}
                  {...negoForm.register("quantity", { required: true, min: product.minOrderQty })}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Message (why you need this price)</label>
              <textarea
                className="w-full border rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500"
                rows={3}
                placeholder="e.g. We're a repeat buyer looking for a long-term contract at reduced rates..."
                {...negoForm.register("message", { required: true, minLength: 10 })}
              />
            </div>
            <Button type="submit" variant="outline" className="border-orange-300 text-orange-700 hover:bg-orange-50" disabled={negotiate.isPending}>
              <Handshake size={16} className="mr-2" />
              {negotiate.isPending ? "Sending…" : "Submit Negotiation Request"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

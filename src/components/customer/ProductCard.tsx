"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ShoppingCart, Star, Package, Check, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface Product {
  id: string; name: string; slug: string; description: string;
  finalPrice: number; unit: string; minOrderQty: number;
  imageUrls: string[]; category: { name: string; slug: string }; stock: number;
  isFeatured: boolean;
}

const CATEGORY_GRADIENTS: Record<string, string> = {
  "fish-seafood":   "from-sky-400 to-cyan-500",
  "fish-meal-oil":  "from-blue-400 to-blue-600",
  "meat-products":  "from-rose-400 to-red-500",
  "packaging-print":"from-amber-400 to-orange-500",
  default:          "from-slate-400 to-slate-600",
};

export function ProductCard({ product }: { product: Product }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const gradient = CATEGORY_GRADIENTS[product.category?.slug ?? ""] ?? CATEGORY_GRADIENTS.default;
  const isOutOfStock = product.stock < product.minOrderQty;

  const addToCart = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: product.minOrderQty }),
      });
      if (!r.ok) { const e = await r.json(); throw new Error(e.error || "Failed to add"); }
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
      toast({ title: "Added to cart!", description: product.name });
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const hasImage = product.imageUrls?.[0] && !imgError;

  return (
    <div className={cn(
      "group relative bg-white rounded-2xl overflow-hidden border border-slate-100",
      "hover:border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300",
      "flex flex-col",
    )}>
      {/* Image area */}
      <Link href={`/products/${product.slug}`} className="block relative overflow-hidden bg-slate-100">
        <div className="aspect-[4/3]">
          {hasImage ? (
            <img
              src={product.imageUrls[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}>
              <Package size={40} className="text-white/50" />
            </div>
          )}
        </div>

        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          {product.isFeatured && (
            <span className="bg-sky-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
              <Star size={8} fill="white" /> Featured
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-slate-800/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
              Out of Stock
            </span>
          )}
        </div>

        {/* Quick-view on hover */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <div className="text-center">
            <span className="inline-block bg-white/90 backdrop-blur-sm text-slate-800 text-xs font-medium px-3 py-1.5 rounded-full shadow-sm">
              View details →
            </span>
          </div>
        </div>
      </Link>

      {/* Card body */}
      <div className="p-4 flex flex-col flex-1">
        {/* Category tag */}
        <span className="inline-block text-[10px] font-semibold tracking-wide uppercase text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md mb-2 self-start">
          {product.category?.name}
        </span>

        {/* Name */}
        <Link href={`/products/${product.slug}`} className="block flex-1">
          <h3 className="font-semibold text-slate-900 text-sm leading-snug mb-1 hover:text-sky-700 transition-colors line-clamp-2">
            {product.name}
          </h3>
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{product.description}</p>
        </Link>

        {/* Price row */}
        <div className="mt-3 pt-3 border-t border-slate-100">
          <div className="flex items-baseline gap-1 mb-0.5">
            <span className="text-xl font-bold text-slate-900">{formatCurrency(product.finalPrice)}</span>
            <span className="text-xs text-slate-400 font-normal">/{product.unit}</span>
          </div>
          <p className="text-[11px] text-slate-400 mb-3">
            Min. order: <span className="font-medium text-slate-500">{product.minOrderQty} {product.unit}</span>
          </p>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              size="sm"
              className={cn(
                "flex-1 h-9 text-xs font-semibold transition-all",
                added
                  ? "bg-emerald-500 hover:bg-emerald-500 text-white"
                  : "bg-sky-500 hover:bg-sky-600 text-white"
              )}
              disabled={isOutOfStock || addToCart.isPending}
              onClick={() => addToCart.mutate()}
            >
              {added ? (
                <><Check size={13} className="mr-1.5" /> Added!</>
              ) : addToCart.isPending ? (
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Adding…</span>
              ) : (
                <><ShoppingCart size={13} className="mr-1.5" /> Add to Cart</>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="h-9 w-9 p-0 border-slate-200 hover:border-sky-300 hover:bg-sky-50 flex-shrink-0"
              title="Negotiate price"
            >
              <Link href={`/products/${product.slug}#negotiate`}>
                <MessageSquare size={14} className="text-slate-500" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

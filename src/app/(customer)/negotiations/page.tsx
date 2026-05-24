"use client";

import { useQuery } from "@tanstack/react-query";
import { Handshake, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate, calculateDiscount } from "@/lib/utils";
import Link from "next/link";

export default function NegotiationsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["my-negotiations-list"],
    queryFn: async () => {
      const r = await fetch("/api/negotiations?limit=50");
      return r.json();
    },
  });

  const negotiations = data?.negotiations ?? [];

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">My Negotiations</h1>
      <p className="text-gray-500 text-sm">Track all your price negotiation requests here.</p>

      {isLoading && <div className="text-center py-8 text-gray-400">Loading…</div>}

      {!isLoading && negotiations.length === 0 && (
        <div className="text-center py-16">
          <Handshake size={48} className="mx-auto mb-4 text-gray-200" />
          <p className="text-gray-500 mb-4">No negotiations yet</p>
          <Button asChild><Link href="/products">Browse Products</Link></Button>
        </div>
      )}

      {negotiations.map((n: {
        id: string; listedPrice: number; requestedPrice: number;
        counterPrice: number | null; finalPrice: number | null;
        quantity: number; status: string; createdAt: string;
        product: { name: string; unit: string; imageUrls: string[] };
        messages: { createdAt: string }[];
      }) => {
        const statusColor = {
          PENDING: "warning", COUNTER_OFFERED: "info", ACCEPTED: "success",
          REJECTED: "destructive", EXPIRED: "secondary", CONVERTED: "success",
        }[n.status] as "warning" | "info" | "success" | "destructive" | "secondary";

        return (
          <Link key={n.id} href={`/negotiations/${n.id}`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer mb-3">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                    {n.product.imageUrls?.[0] ? (
                      <img src={n.product.imageUrls[0]} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gray-100" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <p className="font-medium">{n.product.name}</p>
                      <Badge variant={statusColor}>{n.status}</Badge>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{n.quantity} {n.product.unit}</p>
                    <div className="flex items-center gap-3 mt-2 text-sm">
                      <span className="text-gray-400 line-through">{formatCurrency(n.listedPrice)}</span>
                      <span className="font-medium text-orange-600">{formatCurrency(n.requestedPrice)}</span>
                      <span className="text-xs text-red-500">-{calculateDiscount(n.listedPrice, n.requestedPrice)}% off</span>
                      {n.counterPrice && (
                        <span className="text-blue-600 font-medium">Counter: {formatCurrency(n.counterPrice)}</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(n.createdAt)}</p>
                  </div>
                  <ArrowRight size={16} className="text-gray-400 self-center" />
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}

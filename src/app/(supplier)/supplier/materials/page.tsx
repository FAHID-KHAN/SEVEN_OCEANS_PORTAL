"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/utils";
import { Package, TrendingUp, ChevronDown, ChevronUp, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WhatsAppNegotiateButton } from "@/components/ui/whatsapp-negotiate";
import { Badge } from "@/components/ui/badge";

type Material = {
  id: string; name: string; unit: string; costPerUnit: number; currency: string;
  description: string | null; sku: string | null; assignedAt: string;
  bids: Array<{ id: string; bidPrice: number; status: string; createdAt: string; notes: string | null }>;
  products: Array<{ product: { id: string; name: string; finalPrice: number; unit: string } }>;
};

export default function SupplierMaterialsPage() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["supplier-materials"],
    queryFn: async () => {
      const r = await fetch("/api/supplier/materials");
      return r.json();
    },
  });

  const submitBid = useMutation({
    mutationFn: async ({ materialId, bidPrice, notes }: { materialId: string; bidPrice: number; notes?: string }) => {
      const r = await fetch("/api/supplier/bids", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialId, bidPrice, notes }),
      });
      if (!r.ok) { const e = await r.json(); throw new Error(e.error); }
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["supplier-materials"] });
      qc.invalidateQueries({ queryKey: ["supplier-bids"] });
      toast({ title: "Bid submitted! Admin will review shortly." });
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-4 animate-pulse">
        {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
      </div>
    );
  }

  const materials: Material[] = data?.materials ?? [];

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-brand-900">My Assigned Materials</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Submit new price bids below. Admin reviews and approves before the buyer price updates.
        </p>
      </div>

      {materials.length === 0 && (
        <div className="bg-white rounded-xl border border-dashed border-gray-200 p-12 text-center">
          <Package size={40} className="mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 text-sm">No materials assigned yet. Contact admin to get assigned.</p>
        </div>
      )}

      {materials.map((mat) => {
        const isOpen = expandedId === mat.id;
        const lastBid = mat.bids[0];
        const pendingBid = mat.bids.find(b => b.status === "PENDING");

        return (
          <div key={mat.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            {/* Material header row */}
            <button
              onClick={() => setExpandedId(isOpen ? null : mat.id)}
              className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors text-left"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center">
                  <Package size={18} className="text-brand-700" />
                </div>
                <div>
                  <p className="font-semibold text-brand-900">{mat.name}</p>
                  <p className="text-xs text-gray-500">{mat.sku} · {mat.unit}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {/* Current price */}
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-gray-400">Current Price</p>
                  <p className="font-bold text-brand-900">{formatCurrency(mat.costPerUnit)}/{mat.unit}</p>
                </div>
                {/* Last bid status */}
                {lastBid && (
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-gray-400">Last Bid</p>
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-sm">{formatCurrency(lastBid.bidPrice)}</span>
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                        lastBid.status === "APPROVED" ? "bg-green-100 text-green-700" :
                        lastBid.status === "REJECTED" ? "bg-red-100 text-red-700" :
                        "bg-amber-100 text-amber-700"
                      }`}>{lastBid.status}</span>
                    </div>
                  </div>
                )}
                {/* Pending badge */}
                {pendingBid && (
                  <Badge variant="warning" className="text-[10px]">Pending Review</Badge>
                )}
                {isOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
              </div>
            </button>

            {/* Expanded panel */}
            {isOpen && (
              <div className="border-t border-gray-100 p-5 bg-gray-50/50 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Linked products */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Products Using This Material</p>
                    {mat.products.length === 0 ? (
                      <p className="text-xs text-gray-400">No products linked</p>
                    ) : (
                      <div className="space-y-1.5">
                        {mat.products.map(({ product: p }) => (
                          <div key={p.id} className="flex justify-between items-center bg-white rounded-lg px-3 py-2 border border-gray-100">
                            <p className="text-sm text-brand-900">{p.name}</p>
                            <p className="text-sm font-semibold text-brand-700">{formatCurrency(p.finalPrice)}/{p.unit}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit new bid */}
                  <BidForm
                    material={mat}
                    onSubmit={(bidPrice, notes) => submitBid.mutate({ materialId: mat.id, bidPrice, notes })}
                    isPending={submitBid.isPending}
                    userName={session?.user?.name ?? ""}
                    disabled={!!pendingBid}
                  />
                </div>

                {/* Bid history */}
                {mat.bids.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Recent Bid History</p>
                    <div className="space-y-1.5">
                      {mat.bids.slice(0, 4).map((bid) => (
                        <div key={bid.id} className="flex justify-between items-center bg-white rounded-lg px-3 py-2 border border-gray-100">
                          <div>
                            <span className="font-semibold text-sm text-brand-900">{formatCurrency(bid.bidPrice)}/{mat.unit}</span>
                            {bid.notes && <span className="text-xs text-gray-400 ml-2">— {bid.notes}</span>}
                          </div>
                          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                            bid.status === "APPROVED" ? "bg-green-100 text-green-700" :
                            bid.status === "REJECTED" ? "bg-red-100 text-red-700" :
                            "bg-amber-100 text-amber-700"
                          }`}>{bid.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* WhatsApp negotiate */}
                <div className="flex justify-end pt-1">
                  <WhatsAppNegotiateButton
                    productName={mat.name}
                    currentPrice={mat.costPerUnit}
                    unit={mat.unit}
                    userName={session?.user?.name ?? "Supplier"}
                    userType="supplier"
                    size="sm"
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function BidForm({
  material, onSubmit, isPending, userName, disabled,
}: {
  material: Material;
  onSubmit: (price: number, notes?: string) => void;
  isPending: boolean;
  userName: string;
  disabled: boolean;
}) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<{ bidPrice: string; notes: string }>();

  const submit = handleSubmit((v) => {
    onSubmit(parseFloat(v.bidPrice), v.notes || undefined);
    reset();
  });

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Submit New Price Bid</p>
      {disabled ? (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
          You have a pending bid awaiting admin review. You can submit a new bid once it&apos;s reviewed.
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-2">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">
              Your Bid Price (per {material.unit})
            </label>
            <Input
              type="number"
              step="0.0001"
              placeholder={`Current: ${formatCurrency(material.costPerUnit)}`}
              className="text-sm focus-visible:ring-gold-500"
              {...register("bidPrice", { required: true, min: 0.0001 })}
            />
            {errors.bidPrice && <p className="text-xs text-red-500 mt-1">Valid price required</p>}
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Notes (optional)</label>
            <Input
              type="text"
              placeholder="e.g. Seasonal rate, bulk discount…"
              className="text-sm focus-visible:ring-gold-500"
              {...register("notes")}
            />
          </div>
          <Button
            type="submit"
            size="sm"
            className="w-full bg-brand-900 hover:bg-brand-800 text-white"
            disabled={isPending}
          >
            <Send size={13} className="mr-1.5" />
            {isPending ? "Submitting…" : "Submit Bid for Review"}
          </Button>
        </form>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { CheckCircle, XCircle, Clock, TrendingUp, TrendingDown, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

type Bid = {
  id: string; bidPrice: number; status: string; notes: string | null;
  createdAt: string; reviewedAt: string | null;
  supplier: { id: string; name: string; email: string; company: string };
  material: {
    id: string; name: string; unit: string; costPerUnit: number;
    products: Array<{ product: { id: string; name: string; finalPrice: number } }>;
  };
};

export function AdminSupplierBids() {
  const [statusFilter, setStatusFilter] = useState<string>("PENDING");
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-supplier-bids", statusFilter],
    queryFn: async () => {
      const r = await fetch(`/api/admin/supplier-bids?status=${statusFilter}`);
      return r.json();
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: "approve" | "reject" }) => {
      const r = await fetch(`/api/admin/supplier-bids/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!r.ok) throw new Error("Action failed");
      return r.json();
    },
    onSuccess: (data, { action }) => {
      qc.invalidateQueries({ queryKey: ["admin-supplier-bids"] });
      qc.invalidateQueries({ queryKey: ["admin-materials"] });
      if (action === "approve") {
        toast({
          title: "✅ Bid approved",
          description: `Material price updated. ${data.affectedProducts} product(s) repriced automatically.`,
        });
      } else {
        toast({ title: "Bid rejected", variant: "destructive" });
      }
    },
    onError: () => toast({ title: "Action failed", variant: "destructive" }),
  });

  const bids: Bid[] = data?.bids ?? [];

  return (
    <div className="space-y-4">
      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "PENDING",  label: "Pending Review", color: "bg-amber-50 text-amber-700 border-amber-200" },
          { key: "APPROVED", label: "Approved",        color: "bg-green-50 text-green-700 border-green-200" },
          { key: "REJECTED", label: "Rejected",        color: "bg-red-50 text-red-700 border-red-200" },
          { key: "",         label: "All",             color: "bg-gray-100 text-gray-700 border-gray-200" },
        ].map(({ key, label, color }) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              statusFilter === key
                ? "ring-2 ring-brand-500 ring-offset-1 " + color
                : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[1,2,3].map(i => <div key={i} className="h-28 bg-gray-100 rounded-xl" />)}
        </div>
      ) : bids.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-gray-200 p-16 text-center">
          <Clock size={40} className="mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 text-sm">No {statusFilter.toLowerCase() || ""} bids found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bids.map((bid) => {
            const diff    = bid.bidPrice - bid.material.costPerUnit;
            const pct     = bid.material.costPerUnit > 0
              ? ((Math.abs(diff) / bid.material.costPerUnit) * 100).toFixed(1)
              : "0";
            const isUp    = diff > 0;
            const isPending = bid.status === "PENDING";

            return (
              <div
                key={bid.id}
                className={`bg-white rounded-xl border p-5 ${
                  bid.status === "APPROVED" ? "border-green-200 bg-green-50/30" :
                  bid.status === "REJECTED" ? "border-red-200 bg-red-50/20" :
                  "border-gray-100"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  {/* Left — supplier + material */}
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center shrink-0">
                      <Package size={18} className="text-brand-700" />
                    </div>
                    <div>
                      <p className="font-semibold text-brand-900">{bid.material.name}</p>
                      <p className="text-xs text-gray-500">{bid.supplier.name} · {bid.supplier.company}</p>
                      {bid.notes && (
                        <p className="text-xs text-gray-400 italic mt-1">"{bid.notes}"</p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">{formatDateTime(bid.createdAt)}</p>
                    </div>
                  </div>

                  {/* Center — price comparison */}
                  <div className="flex items-center gap-4 sm:text-right">
                    <div>
                      <p className="text-xs text-gray-400">Current Price</p>
                      <p className="font-semibold text-brand-900 text-sm">
                        {formatCurrency(bid.material.costPerUnit)}/{bid.material.unit}
                      </p>
                    </div>
                    <div className="text-xl text-gray-300">→</div>
                    <div>
                      <p className="text-xs text-gray-400">Bid Price</p>
                      <p className="font-bold text-lg text-brand-900">
                        {formatCurrency(bid.bidPrice)}/{bid.material.unit}
                      </p>
                      <div className={`flex items-center gap-1 text-xs font-medium ${isUp ? "text-red-500" : "text-green-600"}`}>
                        {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {isUp ? "+" : "-"}{pct}%
                      </div>
                    </div>
                  </div>

                  {/* Right — actions */}
                  {isPending ? (
                    <div className="flex gap-2 sm:flex-col">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white flex-1 sm:flex-none"
                        onClick={() => reviewMutation.mutate({ id: bid.id, action: "approve" })}
                        disabled={reviewMutation.isPending}
                      >
                        <CheckCircle size={14} className="mr-1.5" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-300 text-red-600 hover:bg-red-50 flex-1 sm:flex-none"
                        onClick={() => reviewMutation.mutate({ id: bid.id, action: "reject" })}
                        disabled={reviewMutation.isPending}
                      >
                        <XCircle size={14} className="mr-1.5" />
                        Reject
                      </Button>
                    </div>
                  ) : (
                    <div className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                      bid.status === "APPROVED"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}>
                      {bid.status === "APPROVED" ? "✓ Approved" : "✕ Rejected"}
                      {bid.reviewedAt && (
                        <span className="font-normal text-[10px] block opacity-70">
                          {formatDateTime(bid.reviewedAt)}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Affected products */}
                {bid.material.products.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-1.5">
                      Affected Products ({bid.material.products.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {bid.material.products.map(({ product: p }) => (
                        <span key={p.id} className="text-xs bg-brand-50 text-brand-700 px-2 py-0.5 rounded-full border border-brand-100">
                          {p.name} — {formatCurrency(p.finalPrice)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

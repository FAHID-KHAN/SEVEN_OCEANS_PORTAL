"use client";

import { useQuery } from "@tanstack/react-query";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { TrendingUp, Clock, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";

type Bid = {
  id: string; bidPrice: number; status: string; notes: string | null;
  createdAt: string; reviewedAt: string | null;
  material: { id: string; name: string; unit: string; costPerUnit: number };
};

const statusConfig: Record<string, { icon: typeof Clock; color: string; bg: string }> = {
  PENDING:  { icon: Clock,         color: "text-amber-600", bg: "bg-amber-50 border-amber-100" },
  APPROVED: { icon: CheckCircle,   color: "text-green-600", bg: "bg-green-50 border-green-100" },
  REJECTED: { icon: XCircle,       color: "text-red-600",   bg: "bg-red-50 border-red-100" },
};

export default function SupplierBidsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["supplier-bids"],
    queryFn: async () => {
      const r = await fetch("/api/supplier/bids");
      return r.json();
    },
  });

  const bids: Bid[] = data?.bids ?? [];

  const stats = {
    total:    bids.length,
    pending:  bids.filter(b => b.status === "PENDING").length,
    approved: bids.filter(b => b.status === "APPROVED").length,
    rejected: bids.filter(b => b.status === "REJECTED").length,
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-brand-900">My Price Bids</h1>
        <p className="text-sm text-gray-500 mt-0.5">Track all your submitted bids and their approval status.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Bids",     value: stats.total,    color: "text-brand-900",  bg: "bg-brand-50" },
          { label: "Pending Review", value: stats.pending,  color: "text-amber-700",  bg: "bg-amber-50" },
          { label: "Approved",       value: stats.approved, color: "text-green-700",  bg: "bg-green-50" },
          { label: "Rejected",       value: stats.rejected, color: "text-red-700",    bg: "bg-red-50" },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-xl p-4 border`}>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Bids list */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b flex items-center gap-2">
          <TrendingUp size={16} className="text-gold-500" />
          <h2 className="font-semibold text-brand-900">All Bids</h2>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1,2,3].map(i => <div key={i} className="h-14 bg-gray-100 rounded-lg" />)}
          </div>
        ) : bids.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <TrendingUp size={36} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">No bids submitted yet.</p>
            <Link href="/supplier/materials" className="text-xs text-gold-600 font-medium mt-1 inline-block hover:underline">
              Go to My Materials →
            </Link>
          </div>
        ) : (
          <div className="divide-y">
            {bids.map((bid) => {
              const cfg = statusConfig[bid.status] ?? statusConfig.PENDING;
              const Icon = cfg.icon;
              const diff = bid.bidPrice - bid.material.costPerUnit;
              const pct = bid.material.costPerUnit > 0
                ? ((diff / bid.material.costPerUnit) * 100).toFixed(1)
                : "0";
              return (
                <div key={bid.id} className={`flex items-center justify-between px-5 py-4 ${cfg.bg} border-l-2 ${cfg.color.replace("text-", "border-")}`}>
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={cfg.color} />
                    <div>
                      <p className="font-medium text-brand-900 text-sm">{bid.material.name}</p>
                      <p className="text-xs text-gray-500">{formatDateTime(bid.createdAt)}</p>
                      {bid.notes && <p className="text-xs text-gray-400 italic mt-0.5">{bid.notes}</p>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-brand-900">{formatCurrency(bid.bidPrice)}/{bid.material.unit}</p>
                    <p className={`text-xs font-medium ${diff > 0 ? "text-red-500" : diff < 0 ? "text-green-600" : "text-gray-400"}`}>
                      {diff > 0 ? "+" : ""}{pct}% vs current {formatCurrency(bid.material.costPerUnit)}
                    </p>
                    {bid.status !== "PENDING" && bid.reviewedAt && (
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Reviewed {formatDateTime(bid.reviewedAt)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

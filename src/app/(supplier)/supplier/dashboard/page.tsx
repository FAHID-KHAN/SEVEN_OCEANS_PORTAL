import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Package, TrendingUp, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function SupplierDashboard() {
  const session = await auth();
  if (!session?.user) return null;

  const [materialsCount, bids, pendingBids] = await Promise.all([
    prisma.supplierMaterial.count({ where: { supplierId: session.user.id } }),
    prisma.supplierBid.findMany({
      where: { supplierId: session.user.id },
      include: { material: { select: { name: true, unit: true } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.supplierBid.count({ where: { supplierId: session.user.id, status: "PENDING" } }),
  ]);

  const approvedBids = bids.filter((b) => b.status === "APPROVED").length;

  const statusMap: Record<string, string> = {
    PENDING:  "bg-amber-100 text-amber-800",
    APPROVED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
  };

  return (
    <div className="p-6 space-y-6">
      {/* Welcome */}
      <div className="bg-brand-900 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-gold-500/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <p className="text-gold-400 text-xs font-semibold uppercase tracking-widest mb-1">Supplier Portal</p>
        <h1 className="text-xl font-bold mb-1">
          Welcome, {session.user.name}
        </h1>
        <p className="text-white/60 text-sm">
          Submit price bids for your assigned materials. Admin reviews and approves bids before prices go live.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Assigned Materials", value: materialsCount, icon: Package,     color: "text-blue-600",  bg: "bg-blue-50" },
          { label: "Pending Bids",       value: pendingBids,    icon: Clock,       color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Approved Bids",      value: approvedBids,   icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
              <s.icon size={20} className={s.color} />
            </div>
            <div>
              <p className="text-2xl font-bold text-brand-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent bids */}
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-semibold text-brand-900 flex items-center gap-2">
            <TrendingUp size={16} className="text-gold-500" /> Recent Price Bids
          </h2>
          <Link href="/supplier/bids" className="text-xs text-gold-600 hover:underline font-medium">
            View all
          </Link>
        </div>
        <div className="divide-y">
          {bids.length === 0 ? (
            <p className="text-center text-sm text-gray-400 py-8">
              No bids yet. <Link href="/supplier/materials" className="text-gold-600 font-medium hover:underline">Submit your first bid →</Link>
            </p>
          ) : (
            bids.map((bid) => (
              <div key={bid.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-brand-900">{bid.material.name}</p>
                  <p className="text-xs text-gray-500">{formatDate(bid.createdAt.toISOString())}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-brand-900">
                    {formatCurrency(bid.bidPrice)}/{bid.material.unit}
                  </span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusMap[bid.status]}`}>
                    {bid.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

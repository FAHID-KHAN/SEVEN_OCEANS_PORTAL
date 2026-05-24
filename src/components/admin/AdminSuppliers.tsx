"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDate } from "@/lib/utils";
import { Truck, Package, Clock, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";

type Supplier = {
  id: string; name: string; email: string; company: string;
  phone: string | null; country: string | null; createdAt: string;
  bids: { id: string }[];
  suppliedMaterials: Array<{
    material: { id: string; name: string; unit: string; costPerUnit: number };
  }>;
};

type Material = { id: string; name: string; unit: string; costPerUnit: number };

export function AdminSuppliers() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: suppliersData, isLoading } = useQuery({
    queryKey: ["admin-suppliers"],
    queryFn: async () => {
      const r = await fetch("/api/admin/suppliers");
      return r.json();
    },
  });

  const { data: materialsData } = useQuery({
    queryKey: ["admin-materials-list"],
    queryFn: async () => {
      const r = await fetch("/api/materials");
      return r.json();
    },
  });

  const assignMutation = useMutation({
    mutationFn: async ({ supplierId, materialId, action }: {
      supplierId: string; materialId: string; action: "assign" | "unassign";
    }) => {
      const r = await fetch("/api/admin/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplierId, materialId, action }),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["admin-suppliers"] });
      toast({ title: data.action === "assigned" ? "Material assigned" : "Material unassigned" });
    },
    onError: () => toast({ title: "Failed", variant: "destructive" }),
  });

  const suppliers: Supplier[] = suppliersData?.suppliers ?? [];
  const allMaterials: Material[] = materialsData?.materials ?? [];

  if (isLoading) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1,2].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {suppliers.length === 0 && (
        <div className="bg-white rounded-xl border border-dashed border-gray-200 p-12 text-center">
          <Truck size={40} className="mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 text-sm">No supplier accounts yet.</p>
          <p className="text-xs text-gray-400 mt-1">Register a supplier at /register with role SUPPLIER.</p>
        </div>
      )}

      {suppliers.map((s) => {
        const isOpen = expandedId === s.id;
        const assignedIds = new Set(s.suppliedMaterials.map(sm => sm.material.id));

        return (
          <div key={s.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <button
              onClick={() => setExpandedId(isOpen ? null : s.id)}
              className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors text-left"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-brand-50 rounded-full flex items-center justify-center text-brand-700 font-bold text-sm">
                  {s.name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-brand-900">{s.name}</p>
                  <p className="text-xs text-gray-500">{s.company} · {s.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-gray-400">Assigned Materials</p>
                  <p className="font-bold text-brand-900">{s.suppliedMaterials.length}</p>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-gray-400">Pending Bids</p>
                  <p className="font-bold text-amber-600">{s.bids.length}</p>
                </div>
                <p className="text-xs text-gray-400">{isOpen ? "▲" : "▼"}</p>
              </div>
            </button>

            {isOpen && (
              <div className="border-t border-gray-100 p-5 bg-gray-50/40 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-gray-500">
                  <div><span className="font-medium">Phone:</span> {s.phone ?? "—"}</div>
                  <div><span className="font-medium">Country:</span> {s.country ?? "—"}</div>
                  <div><span className="font-medium">Joined:</span> {formatDate(s.createdAt)}</div>
                  <div><span className="font-medium">Pending bids:</span> {s.bids.length}</div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                    Material Assignments
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {allMaterials.map((mat) => {
                      const assigned = assignedIds.has(mat.id);
                      return (
                        <div
                          key={mat.id}
                          className={`flex items-center justify-between rounded-lg px-3 py-2 border text-sm ${
                            assigned
                              ? "bg-green-50 border-green-200"
                              : "bg-white border-gray-100"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Package size={13} className={assigned ? "text-green-600" : "text-gray-400"} />
                            <span className={assigned ? "text-green-800 font-medium" : "text-gray-600"}>
                              {mat.name}
                            </span>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            className={`h-6 px-2 text-[11px] ${
                              assigned
                                ? "text-red-500 hover:bg-red-50"
                                : "text-green-600 hover:bg-green-50"
                            }`}
                            onClick={() =>
                              assignMutation.mutate({
                                supplierId: s.id,
                                materialId: mat.id,
                                action: assigned ? "unassign" : "assign",
                              })
                            }
                            disabled={assignMutation.isPending}
                          >
                            {assigned ? (
                              <><Minus size={10} className="mr-1" /> Remove</>
                            ) : (
                              <><Plus size={10} className="mr-1" /> Assign</>
                            )}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

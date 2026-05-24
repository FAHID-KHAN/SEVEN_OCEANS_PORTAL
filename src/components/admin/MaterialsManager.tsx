"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, TrendingUp, TrendingDown, AlertCircle, Search, ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  unit: z.string().min(1),
  costPerUnit: z.number().positive(),
  currency: z.string().default("USD"),
  supplier: z.string().optional(),
  notes: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export function MaterialsManager() {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["materials", search],
    queryFn: async () => {
      const r = await fetch(`/api/materials?q=${encodeURIComponent(search)}&limit=50`);
      return r.json();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<FormData> }) => {
      const r = await fetch(`/api/materials/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) throw new Error("Update failed");
      return r.json();
    },
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ["materials"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast({
        title: "Price updated!",
        description: `${result.affectedProducts} product(s) repriced automatically.`,
      });
      setEditing(null);
    },
    onError: () => toast({ title: "Update failed", variant: "destructive" }),
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const r = await fetch("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) throw new Error("Create failed");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["materials"] });
      toast({ title: "Material created!" });
      setShowCreate(false);
    },
    onError: () => toast({ title: "Create failed", variant: "destructive" }),
  });

  const materials = data?.materials ?? [];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search materials..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus size={16} className="mr-2" /> Add Material
        </Button>
      </div>

      {/* Create Form */}
      {showCreate && (
        <MaterialForm
          onSubmit={(d) => createMutation.mutate(d as FormData)}
          onCancel={() => setShowCreate(false)}
          loading={createMutation.isPending}
        />
      )}

      {/* Materials Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
                  <th className="text-left px-4 py-3">Material</th>
                  <th className="text-left px-4 py-3">Supplier</th>
                  <th className="text-left px-4 py-3">Unit</th>
                  <th className="text-right px-4 py-3">Cost / Unit</th>
                  <th className="text-right px-4 py-3">Linked Products</th>
                  <th className="text-right px-4 py-3">Last Update</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-400">
                      Loading...
                    </td>
                  </tr>
                )}
                {!isLoading && materials.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-400">
                      No materials found. Add your first material.
                    </td>
                  </tr>
                )}
                {materials.map((m: {
                  id: string; name: string; description: string; supplier: string;
                  unit: string; costPerUnit: number; currency: string; updatedAt: string;
                  _count: { products: number };
                  priceHistory: { oldPrice: number; newPrice: number; createdAt: string }[];
                }) => (
                  <MaterialRow
                    key={m.id}
                    material={m}
                    isEditing={editing === m.id}
                    onEdit={() => setEditing(m.id)}
                    onCancelEdit={() => setEditing(null)}
                    onSave={(d) => updateMutation.mutate({ id: m.id, data: d })}
                    saving={updateMutation.isPending}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MaterialRow({
  material, isEditing, onEdit, onCancelEdit, onSave, saving,
}: {
  material: {
    id: string; name: string; description: string; supplier: string;
    unit: string; costPerUnit: number; currency: string; updatedAt: string;
    _count: { products: number };
    priceHistory: { oldPrice: number; newPrice: number }[];
  };
  isEditing: boolean;
  onEdit: () => void;
  onCancelEdit: () => void;
  onSave: (d: Partial<FormData>) => void;
  saving: boolean;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<Partial<FormData>>({
    defaultValues: {
      costPerUnit: material.costPerUnit,
      notes: "",
    },
  });

  const lastHistory = material.priceHistory?.[0];
  const priceWentUp = lastHistory && lastHistory.newPrice > lastHistory.oldPrice;
  const priceWentDown = lastHistory && lastHistory.newPrice < lastHistory.oldPrice;

  return (
    <>
      <tr className="border-b hover:bg-gray-50 transition-colors">
        <td className="px-4 py-3">
          <p className="font-medium text-gray-900">{material.name}</p>
          {material.description && (
            <p className="text-xs text-gray-400">{material.description}</p>
          )}
        </td>
        <td className="px-4 py-3 text-gray-600">{material.supplier || "—"}</td>
        <td className="px-4 py-3">
          <Badge variant="outline">{material.unit}</Badge>
        </td>
        <td className="px-4 py-3 text-right">
          <div className="flex items-center justify-end gap-1">
            {priceWentUp && <TrendingUp size={14} className="text-red-500" />}
            {priceWentDown && <TrendingDown size={14} className="text-green-500" />}
            <span className="font-semibold">
              {formatCurrency(material.costPerUnit, material.currency)}
            </span>
          </div>
        </td>
        <td className="px-4 py-3 text-right">
          <Badge variant={material._count.products > 0 ? "info" : "outline"}>
            {material._count.products} product(s)
          </Badge>
        </td>
        <td className="px-4 py-3 text-right text-gray-500 text-xs">
          {formatDateTime(material.updatedAt)}
        </td>
        <td className="px-4 py-3 text-right">
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <Pencil size={14} />
          </Button>
        </td>
      </tr>
      {isEditing && (
        <tr className="bg-blue-50">
          <td colSpan={7} className="px-4 py-4">
            <form onSubmit={handleSubmit(onSave)} className="flex flex-wrap gap-3 items-end">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  New Cost per {material.unit}
                </label>
                <Input
                  type="number"
                  step="0.0001"
                  className="w-36"
                  {...register("costPerUnit", { valueAsNumber: true, required: true, min: 0.0001 })}
                />
              </div>
              <div className="flex-1 min-w-48">
                <label className="text-xs font-medium text-gray-600 block mb-1">
                  Change Note (optional)
                </label>
                <Input placeholder="e.g. Supplier price increase" {...register("notes")} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={saving}>
                  {saving ? "Saving…" : "Save & Reprice"}
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={onCancelEdit}>
                  Cancel
                </Button>
              </div>
              <div className="w-full">
                <p className="text-xs text-blue-700 flex items-center gap-1">
                  <AlertCircle size={12} />
                  Saving will instantly update all {material._count.products} product(s) linked to this material.
                </p>
              </div>
            </form>
          </td>
        </tr>
      )}
    </>
  );
}

function MaterialForm({
  onSubmit, onCancel, loading,
}: {
  onSubmit: (d: FormData) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  return (
    <Card className="border-brand-200 bg-brand-50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">New Material</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Name *</label>
            <Input {...register("name", { required: true })} placeholder="e.g. Salmon Fillet" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Unit *</label>
            <Input {...register("unit", { required: true })} placeholder="kg / litre / piece" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Cost per Unit (USD) *</label>
            <Input
              type="number" step="0.0001"
              {...register("costPerUnit", { valueAsNumber: true, required: true })}
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Supplier</label>
            <Input {...register("supplier")} placeholder="Supplier name" />
          </div>
          <div className="col-span-2 flex gap-2 items-end">
            <Button type="submit" disabled={loading}>
              {loading ? "Creating…" : "Create Material"}
            </Button>
            <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

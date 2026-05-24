"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency, formatDate, calculateDiscount } from "@/lib/utils";
import { CheckCircle, XCircle, MessageSquare, Send, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";

const statusColors: Record<string, "warning" | "info" | "success" | "destructive" | "secondary" | "outline"> = {
  PENDING: "warning",
  COUNTER_OFFERED: "info",
  ACCEPTED: "success",
  REJECTED: "destructive",
  EXPIRED: "secondary",
  CONVERTED: "success",
};

export function AdminNegotiations() {
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [active, setActive] = useState<string | null>(null);
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ["admin-negotiations", statusFilter],
    queryFn: async () => {
      const r = await fetch(`/api/negotiations?limit=50${statusFilter ? `&status=${statusFilter}` : ""}`);
      return r.json();
    },
  });

  const { data: detail } = useQuery({
    queryKey: ["negotiation", active],
    queryFn: async () => {
      if (!active) return null;
      const r = await fetch(`/api/negotiations/${active}`);
      return r.json();
    },
    enabled: !!active,
  });

  const actionMutation = useMutation({
    mutationFn: async ({ id, action, message, priceOffer }: {
      id: string; action: string; message: string; priceOffer?: number;
    }) => {
      const r = await fetch(`/api/negotiations/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, message, priceOffer }),
      });
      if (!r.ok) throw new Error("Action failed");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-negotiations"] });
      qc.invalidateQueries({ queryKey: ["negotiation", active] });
      toast({ title: "Response sent!" });
    },
    onError: () => toast({ title: "Failed", variant: "destructive" }),
  });

  const negotiations = data?.negotiations ?? [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-[calc(100vh-180px)]">
      {/* List */}
      <div className="lg:col-span-2 flex flex-col gap-3">
        {/* Status filters */}
        <div className="flex flex-wrap gap-1.5">
          {["PENDING","COUNTER_OFFERED","ACCEPTED","REJECTED",""].map((s) => (
            <button
              key={s || "ALL"}
              onClick={() => setStatusFilter(s)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                statusFilter === s ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {s || "All"}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto space-y-2">
          {negotiations.map((n: {
            id: string;
            customer: { name: string; company: string };
            product: { name: string };
            listedPrice: number; requestedPrice: number; quantity: number;
            status: string; createdAt: string;
          }) => (
            <button
              key={n.id}
              onClick={() => setActive(n.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                active === n.id
                  ? "border-brand-400 bg-brand-50 shadow-sm"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <p className="font-medium text-sm">{n.customer.name}</p>
                <Badge variant={statusColors[n.status] ?? "outline"} className="text-xs">
                  {n.status}
                </Badge>
              </div>
              <p className="text-xs text-gray-500 mb-2">{n.product.name} · {n.quantity} units</p>
              <div className="flex items-center gap-2 text-xs">
                <span className="line-through text-gray-400">{formatCurrency(n.listedPrice)}</span>
                <ArrowRight size={10} className="text-gray-400" />
                <span className="font-semibold text-orange-600">{formatCurrency(n.requestedPrice)}</span>
                <span className="text-red-500">
                  (-{calculateDiscount(n.listedPrice, n.requestedPrice)}%)
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1">{formatDate(n.createdAt)}</p>
            </button>
          ))}
          {negotiations.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <MessageSquare size={32} className="mx-auto mb-2" />
              <p className="text-sm">No negotiations found</p>
            </div>
          )}
        </div>
      </div>

      {/* Detail Panel */}
      <div className="lg:col-span-3">
        {!active ? (
          <div className="h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <MessageSquare size={48} className="mx-auto mb-3" />
              <p>Select a negotiation to review</p>
            </div>
          </div>
        ) : (
          <NegotiationDetail
            data={detail}
            onAction={(action, message, priceOffer) =>
              actionMutation.mutate({ id: active, action, message, priceOffer })
            }
            loading={actionMutation.isPending}
          />
        )}
      </div>
    </div>
  );
}

function NegotiationDetail({
  data, onAction, loading,
}: {
  data: {
    id: string; status: string; quantity: number; listedPrice: number;
    requestedPrice: number; counterPrice: number | null; finalPrice: number | null;
    customer: { name: string; email: string; company: string };
    product: { name: string; unit: string; finalPrice: number; materialCost: number };
    messages: { id: string; senderRole: string; message: string; priceOffer: number | null; createdAt: string }[];
  } | null;
  onAction: (action: string, message: string, priceOffer?: number) => void;
  loading: boolean;
}) {
  const { register, handleSubmit, reset, watch } = useForm<{
    action: string; message: string; priceOffer: string;
  }>({ defaultValues: { action: "counter", message: "", priceOffer: "" } });
  const action = watch("action");

  if (!data) return <div className="h-full flex items-center justify-center text-gray-400">Loading…</div>;

  const isOpen = ["PENDING","COUNTER_OFFERED"].includes(data.status);
  const discountReq = calculateDiscount(data.listedPrice, data.requestedPrice);
  const minPrice = data.product.materialCost * 1.05; // 5% minimum margin

  const submit = handleSubmit((values) => {
    onAction(values.action, values.message, values.priceOffer ? parseFloat(values.priceOffer) : undefined);
    reset();
  });

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 border-b">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-sm">{data.product.name}</CardTitle>
            <p className="text-xs text-gray-500 mt-0.5">
              {data.customer.name} · {data.customer.company} · {data.quantity} {data.product.unit}
            </p>
          </div>
          <Badge variant={statusColors[data.status] ?? "outline"}>{data.status}</Badge>
        </div>
        {/* Price summary */}
        <div className="grid grid-cols-3 gap-3 mt-3">
          <div className="bg-gray-50 rounded-lg p-3 text-center">
            <p className="text-xs text-gray-500">Listed</p>
            <p className="font-bold text-sm">{formatCurrency(data.listedPrice)}</p>
          </div>
          <div className="bg-orange-50 rounded-lg p-3 text-center">
            <p className="text-xs text-orange-600">Requested</p>
            <p className="font-bold text-sm text-orange-700">{formatCurrency(data.requestedPrice)}</p>
            <p className="text-xs text-red-500">-{discountReq}%</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-3 text-center">
            <p className="text-xs text-blue-600">Min. Price</p>
            <p className="font-bold text-sm text-blue-700">{formatCurrency(minPrice)}</p>
            <p className="text-xs text-gray-400">5% margin floor</p>
          </div>
        </div>
      </CardHeader>

      {/* Messages */}
      <CardContent className="flex-1 overflow-y-auto py-3 space-y-3">
        {data.messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.senderRole === "ADMIN" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${
                m.senderRole === "ADMIN"
                  ? "bg-brand-600 text-white"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              <p className="text-xs opacity-70 mb-1">
                {m.senderRole === "ADMIN" ? "You" : data.customer.name}
              </p>
              <p>{m.message}</p>
              {m.priceOffer && (
                <p className="font-bold mt-1">
                  Offer: {formatCurrency(m.priceOffer)}
                </p>
              )}
            </div>
          </div>
        ))}
      </CardContent>

      {/* Action Form */}
      {isOpen && (
        <div className="border-t p-4">
          <form onSubmit={submit} className="space-y-3">
            <div className="flex gap-2">
              {["message","counter","accept","reject"].map((a) => (
                <label key={a} className="flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" value={a} {...register("action")} className="sr-only" />
                  <span className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    action === a
                      ? a === "accept" ? "bg-green-600 text-white border-green-600"
                        : a === "reject" ? "bg-red-600 text-white border-red-600"
                        : "bg-gray-900 text-white border-gray-900"
                      : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
                  }`}>
                    {a.charAt(0).toUpperCase() + a.slice(1)}
                  </span>
                </label>
              ))}
            </div>
            {action === "counter" && (
              <Input
                type="number"
                step="0.01"
                placeholder={`Counter price (min ${formatCurrency(minPrice)})`}
                {...register("priceOffer")}
              />
            )}
            <div className="flex gap-2">
              <Input
                placeholder="Your message..."
                {...register("message", { required: true })}
                className="flex-1"
              />
              <Button type="submit" disabled={loading} size="sm">
                <Send size={14} />
              </Button>
            </div>
          </form>
        </div>
      )}
    </Card>
  );
}

"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { Handshake, Send, ShoppingCart, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency, formatDateTime, calculateDiscount } from "@/lib/utils";
import { useForm } from "react-hook-form";
import Link from "next/link";

export default function NegotiationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: negotiation, isLoading } = useQuery({
    queryKey: ["negotiation-detail", params.id],
    queryFn: async () => {
      const r = await fetch(`/api/negotiations/${params.id}`);
      return r.json();
    },
  });

  const messageMutation = useMutation({
    mutationFn: async ({ action, message, priceOffer }: { action: string; message: string; priceOffer?: number }) => {
      const r = await fetch(`/api/negotiations/${params.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, message, priceOffer }),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["negotiation-detail", params.id] });
      reset();
      toast({ title: "Message sent!" });
    },
  });

  const { register, handleSubmit, reset } = useForm<{ message: string; priceOffer: string }>();

  if (isLoading) return <div className="text-center py-8 text-gray-400">Loading…</div>;
  if (!negotiation || negotiation.error) return <div className="text-center py-8 text-gray-400">Negotiation not found</div>;

  const isOpen = ["PENDING","COUNTER_OFFERED"].includes(negotiation.status);
  const canAccept = negotiation.status === "COUNTER_OFFERED";

  const submit = handleSubmit((values) => {
    messageMutation.mutate({
      action: "message",
      message: values.message,
      priceOffer: values.priceOffer ? parseFloat(values.priceOffer) : undefined,
    });
  });

  const acceptCounter = () => {
    messageMutation.mutate({ action: "accept", message: "I accept your counter offer." });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Link href="/negotiations" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900">
        <ArrowLeft size={16} /> Back to Negotiations
      </Link>

      {/* Header */}
      <Card>
        <CardContent className="p-5">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="font-bold text-lg">{negotiation.product.name}</h1>
              <p className="text-sm text-gray-500">{negotiation.quantity} {negotiation.product.unit}</p>
            </div>
            <Badge variant={
              { PENDING:"warning", COUNTER_OFFERED:"info", ACCEPTED:"success",
                REJECTED:"destructive", CONVERTED:"success" }[negotiation.status as string] as "warning" | "info" | "success" | "destructive"
            }>
              {negotiation.status}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">Listed Price</p>
              <p className="font-bold">{formatCurrency(negotiation.listedPrice)}</p>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <p className="text-xs text-orange-600">Your Offer</p>
              <p className="font-bold text-orange-700">{formatCurrency(negotiation.requestedPrice)}</p>
              <p className="text-xs text-red-500">-{calculateDiscount(negotiation.listedPrice, negotiation.requestedPrice)}%</p>
            </div>
            {negotiation.counterPrice ? (
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-600">Counter Offer</p>
                <p className="font-bold text-blue-700">{formatCurrency(negotiation.counterPrice)}</p>
              </div>
            ) : negotiation.finalPrice ? (
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-xs text-green-600">Agreed Price</p>
                <p className="font-bold text-green-700">{formatCurrency(negotiation.finalPrice)}</p>
              </div>
            ) : (
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500">Awaiting Reply</p>
                <p className="text-gray-400 text-xl mt-1">…</p>
              </div>
            )}
          </div>

          {canAccept && (
            <Button className="w-full mt-4 bg-green-600 hover:bg-green-700" onClick={acceptCounter}>
              Accept Counter Offer — {formatCurrency(negotiation.counterPrice!)}
            </Button>
          )}

          {negotiation.status === "ACCEPTED" && (
            <Button className="w-full mt-4" asChild>
              <Link href="/cart">
                <ShoppingCart size={16} className="mr-2" /> Go to Cart & Place Order
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Message Thread */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Handshake size={16} /> Conversation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 max-h-80 overflow-y-auto">
          {negotiation.messages.map((m: {
            id: string; senderRole: string; message: string;
            priceOffer: number | null; createdAt: string;
          }) => (
            <div key={m.id} className={`flex ${m.senderRole === "CUSTOMER" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] rounded-xl px-4 py-2.5 text-sm ${
                m.senderRole === "CUSTOMER"
                  ? "bg-brand-600 text-white"
                  : "bg-gray-100 text-gray-800"
              }`}>
                <p className="text-xs opacity-70 mb-0.5">
                  {m.senderRole === "CUSTOMER" ? "You" : "Seven Oceans"} · {formatDateTime(m.createdAt)}
                </p>
                <p>{m.message}</p>
                {m.priceOffer && <p className="font-bold mt-1">Offer: {formatCurrency(m.priceOffer)}</p>}
              </div>
            </div>
          ))}
        </CardContent>

        {isOpen && (
          <div className="border-t p-4">
            <form onSubmit={submit} className="flex gap-2">
              <Input
                placeholder="Send a message or counter-offer..."
                {...register("message", { required: true })}
                className="flex-1"
              />
              <Button type="submit" size="icon" disabled={messageMutation.isPending}>
                <Send size={16} />
              </Button>
            </form>
          </div>
        )}
      </Card>
    </div>
  );
}

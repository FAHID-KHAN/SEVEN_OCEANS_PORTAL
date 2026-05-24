"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import { SevenOceansLogo } from "@/components/ui/logo";

interface LoginForm {
  email: string;
  password: string;
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>();

  const onSubmit = handleSubmit(async (data) => {
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        toast({ title: "Invalid email or password", variant: "destructive" });
      } else {
        const sessRes = await fetch("/api/auth/session");
        const sess = await sessRes.json();
        const role = sess?.user?.role;
        if (params.get("callbackUrl")) {
          router.push(params.get("callbackUrl")!);
        } else if (role === "ADMIN" || role === "SUPER_ADMIN") {
          router.push("/admin");
        } else if (role === "SUPPLIER") {
          router.push("/supplier/dashboard");
        } else {
          router.push("/dashboard");
        }
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  });

  return (
    <>
      {/* Gold rule */}
      <div className="h-0.5 w-10 bg-gold-500 rounded-full mb-6" />
      <h2 className="text-xl font-bold text-brand-900 mb-1">Sign In</h2>
      <p className="text-sm text-gray-500 mb-6">Access your account</p>

      {params.get("error") && (
        <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          Authentication failed. Please try again.
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide block mb-1.5">
            Email
          </label>
          <Input
            type="email"
            placeholder="your@email.com"
            className="focus-visible:ring-gold-500"
            {...register("email", { required: "Email is required" })}
          />
          {errors.email && (
            <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide block mb-1.5">
            Password
          </label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="pr-10 focus-visible:ring-gold-500"
              {...register("password", { required: "Password is required" })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full bg-brand-900 hover:bg-brand-800 text-white font-semibold h-11 mt-2"
          disabled={loading}
        >
          {loading ? "Signing in…" : (
            <>Sign In <ArrowRight size={15} className="ml-2" /></>
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-gold-600 font-semibold hover:text-gold-700">
          Create account
        </Link>
      </p>
    </>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-brand-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background dot grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(201,168,76,1) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      {/* Gold glow top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-px bg-gradient-to-r from-transparent via-gold-500/60 to-transparent" />

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <SevenOceansLogo variant="light" size="lg" showTagline />
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <Suspense fallback={<div className="h-64 animate-pulse bg-gray-50 rounded-lg" />}>
            <LoginForm />
          </Suspense>
        </div>

        <p className="text-center text-white/25 text-xs mt-6">
          © 2025 Seven Oceans Group &middot; 7og.co
        </p>
      </div>
    </div>
  );
}

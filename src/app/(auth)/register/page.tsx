"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import { SevenOceansLogo } from "@/components/ui/logo";

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  company?: string;
  phone?: string;
  country?: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>();
  const password = watch("password");

  const onSubmit = handleSubmit(async (data) => {
    setLoading(true);
    try {
      const r = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password,
          company: data.company,
          phone: data.phone,
          country: data.country,
        }),
      });

      if (!r.ok) {
        const e = await r.json();
        toast({ title: e.error || "Registration failed", variant: "destructive" });
        return;
      }

      toast({ title: "Account created! Please sign in." });
      router.push("/login");
    } catch {
      toast({ title: "Something went wrong", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  });

  const label = "text-xs font-semibold text-gray-700 uppercase tracking-wide block mb-1.5";

  return (
    <div className="min-h-screen bg-brand-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dot grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(201,168,76,1) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-px bg-gradient-to-r from-transparent via-gold-500/60 to-transparent" />

      <div className="relative w-full max-w-lg">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <SevenOceansLogo variant="light" size="lg" showTagline />
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="h-0.5 w-10 bg-gold-500 rounded-full mb-5" />
          <h2 className="text-xl font-bold text-brand-900 mb-1">Create Account</h2>
          <p className="text-sm text-gray-500 mb-6">Register as a verified buyer</p>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className={label}>Full Name <span className="text-red-400 normal-case">*</span></label>
                <Input
                  placeholder="John Doe"
                  className="focus-visible:ring-gold-500"
                  {...register("name", { required: "Name is required", minLength: { value: 2, message: "Too short" } })}
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
              </div>

              <div className="col-span-2">
                <label className={label}>Email <span className="text-red-400 normal-case">*</span></label>
                <Input
                  type="email"
                  placeholder="your@company.com"
                  className="focus-visible:ring-gold-500"
                  {...register("email", { required: "Email is required" })}
                />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className={label}>Password <span className="text-red-400 normal-case">*</span></label>
                <div className="relative">
                  <Input
                    type={showPass ? "text" : "password"}
                    placeholder="Min. 8 chars"
                    className="pr-10 focus-visible:ring-gold-500"
                    {...register("password", { required: true, minLength: { value: 8, message: "Min 8 chars" } })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
              </div>

              <div>
                <label className={label}>Confirm Password <span className="text-red-400 normal-case">*</span></label>
                <Input
                  type="password"
                  placeholder="Repeat password"
                  className="focus-visible:ring-gold-500"
                  {...register("confirmPassword", {
                    required: true,
                    validate: (v) => v === password || "Passwords don't match",
                  })}
                />
                {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword.message}</p>}
              </div>

              <div>
                <label className={label}>Company</label>
                <Input
                  placeholder="Your company name"
                  className="focus-visible:ring-gold-500"
                  {...register("company")}
                />
              </div>

              <div>
                <label className={label}>Phone</label>
                <Input
                  placeholder="+1 234 567 890"
                  className="focus-visible:ring-gold-500"
                  {...register("phone")}
                />
              </div>

              <div className="col-span-2">
                <label className={label}>Country</label>
                <Input
                  placeholder="e.g. United Kingdom"
                  className="focus-visible:ring-gold-500"
                  {...register("country")}
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-brand-900 hover:bg-brand-800 text-white font-semibold h-11 mt-2"
              disabled={loading}
            >
              {loading ? "Creating Account…" : (
                <>Create Account <ArrowRight size={15} className="ml-2" /></>
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-gold-600 font-semibold hover:text-gold-700">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-center text-white/25 text-xs mt-6">
          © 2025 Seven Oceans Group &middot; 7og.co
        </p>
      </div>
    </div>
  );
}

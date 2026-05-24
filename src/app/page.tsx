import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  Package, Handshake, ShieldCheck, TrendingUp, ArrowRight,
  Fish, Beef, Box, Shirt, ChevronRight, Star, Truck, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SevenOceansLogo } from "@/components/ui/logo";

export default async function LandingPage() {
  const session = await auth();
  if (session?.user) {
    if (["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) redirect("/admin");
    else if (session.user.role === "SUPPLIER") redirect("/supplier/dashboard");
    else redirect("/dashboard");
  }

  const divisions = [
    { name: "Fish & Seafood",      desc: "IQF fillets, export-quality preparations",           icon: Fish,       color: "from-sky-400 to-cyan-500",     img: "https://images.unsplash.com/photo-1559847844-5315695dadae?w=400&q=75" },
    { name: "Fish Meal & Oil",     desc: "Omega-3 oils for aquaculture & agriculture",          icon: Package,    color: "from-blue-400 to-blue-600",     img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=75" },
    { name: "Meat Products",       desc: "Halal certified beef, mutton & chicken",              icon: Beef,       color: "from-rose-400 to-red-500",      img: "https://images.unsplash.com/photo-1588347818125-5b84b1dc1b80?w=400&q=75" },
    { name: "Packaging & Print",   desc: "Corrugated boxes, PP solutions, print",               icon: Box,        color: "from-amber-400 to-orange-500",  img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&q=75" },
    { name: "Fresh Delivery",      desc: "FishNFood — last-mile fresh grocery",                 icon: Truck,      color: "from-emerald-400 to-green-500", img: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=75" },
    { name: "Fashion",             desc: "LOUVANNE — contemporary clothing",                   icon: Shirt,      color: "from-purple-400 to-violet-500", img: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=400&q=75" },
  ];

  const features = [
    { icon: BarChart3,    title: "Live Pricing",           desc: "Material cost changes cascade instantly to every product across all categories." },
    { icon: Package,      title: "Full Catalogue",         desc: "Browse hundreds of products with transparent specifications and minimum order quantities." },
    { icon: Handshake,    title: "Price Negotiations",     desc: "Submit bulk-deal offers directly. Get a response from our team within 24 hours." },
    { icon: ShieldCheck,  title: "Secure B2B Access",      desc: "Role-based accounts for buyers, suppliers and admins with JWT-secured sessions." },
  ];

  const stats = [
    { value: "6+",    label: "Product Categories" },
    { value: "100+",  label: "SKUs Available" },
    { value: "24h",   label: "Quote Response" },
    { value: "HACCP", label: "Certified" },
  ];

  return (
    <div className="min-h-screen bg-white font-[var(--font-inter)]">

      {/* ── NAV ─────────────────────────────────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <SevenOceansLogo variant="dark" size="md" />
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900 hidden sm:flex">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-sky-500 hover:bg-sky-600 text-white font-semibold shadow-sm">
                Get Started <ArrowRight size={14} className="ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────────── */}
      <section className="relative pt-16 overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1498654200943-1088dd4438ae?w=1600&q=80"
            alt="Ocean seafood"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/85 via-sky-900/70 to-slate-900/80" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-24 sm:py-32 lg:py-40">
          <div className="max-w-2xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-sky-500/20 border border-sky-400/30 rounded-full px-4 py-1.5 text-sm text-sky-300 mb-6">
              <TrendingUp size={13} />
              Live-priced B2B Commerce Portal
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Buy directly from
              <span className="block text-sky-400">Seven Oceans Group</span>
            </h1>

            <p className="text-lg text-slate-300 leading-relaxed mb-8 max-w-xl">
              Access our full product catalogue with live pricing, negotiate bulk deals,
              and track every order — built for wholesale buyers.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link href="/register">
                <Button size="lg" className="bg-sky-500 hover:bg-sky-400 text-white font-semibold shadow-lg px-7 h-12">
                  Create Buyer Account <ArrowRight size={16} className="ml-2" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 h-12 px-7">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="relative border-t border-white/10 bg-slate-900/50 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ───────────────────────────────────── */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-sky-600 mb-1">What We Supply</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Featured Products</h2>
            </div>
            <Link href="/register" className="hidden sm:flex items-center gap-1 text-sm text-sky-600 hover:text-sky-700 font-medium">
              View all <ChevronRight size={15} />
            </Link>
          </div>

          {/* Product image cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-4 sm:gap-6">
            {[
              { name: "Salmon Fillet (IQF)",       price: "from $8.60/kg",  img: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&q=80",  badge: "Featured" },
              { name: "Premium Fish Oil",           price: "from $2.46/L",   img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&q=80",  badge: "Featured" },
              { name: "Halal Beef Mince (Frozen)",  price: "from $9.90/kg",  img: "https://images.unsplash.com/photo-1588347818125-5b84b1dc1b80?w=600&q=80",  badge: "Halal" },
            ].map((p) => (
              <div key={p.name} className="group relative rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={p.img}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="absolute top-3 left-3">
                  <span className="bg-sky-500 text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                    <Star size={9} /> {p.badge}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-slate-900 text-sm leading-tight">{p.name}</h3>
                  <p className="text-sky-600 font-bold text-sm mt-1">{p.price}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-8 sm:hidden">
            <Link href="/register">
              <Button variant="outline" size="sm" className="border-sky-200 text-sky-600">
                View all products <ChevronRight size={14} className="ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── DIVISIONS ───────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold tracking-widest uppercase text-sky-600 mb-2">Our Business Divisions</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Six verticals, one supply chain</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {divisions.map((d) => (
              <Link key={d.name} href="/register" className="group flex flex-col items-center text-center p-4 sm:p-5 rounded-2xl border border-slate-100 bg-white hover:border-sky-200 hover:shadow-md transition-all">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${d.color} flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform`}>
                  <d.icon size={22} className="text-white" />
                </div>
                <h3 className="font-semibold text-slate-800 text-xs leading-snug mb-1">{d.name}</h3>
                <p className="text-[10px] text-slate-400 leading-relaxed hidden sm:block">{d.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ────────────────────────────────────────── */}
      <section className="bg-slate-900 py-20 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <p className="text-xs font-semibold tracking-widest uppercase text-sky-400 mb-2">Portal Capabilities</p>
            <h2 className="text-2xl sm:text-3xl font-bold">Built for wholesale commerce</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f, i) => (
              <div key={f.title} className="relative bg-slate-800/60 border border-slate-700 rounded-2xl p-6 hover:border-sky-500/50 hover:bg-slate-800 transition-all group">
                <div className="absolute top-5 right-5 text-4xl font-black text-slate-700 group-hover:text-sky-900 transition-colors select-none">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="w-11 h-11 bg-sky-500/10 border border-sky-500/20 rounded-xl flex items-center justify-center mb-4">
                  <f.icon size={20} className="text-sky-400" />
                </div>
                <h3 className="font-semibold text-white mb-2 text-sm">{f.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────── */}
      <section className="relative py-24 overflow-hidden bg-sky-500">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}
        />
        <div className="relative max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to start ordering?
          </h2>
          <p className="text-sky-100 mb-8 text-base leading-relaxed">
            Register for free and get instant access to live-priced wholesale products.
            No minimum commitment. Cancel anytime.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-sky-600 hover:bg-sky-50 font-bold px-8 shadow-lg h-12">
                Create Free Account <ArrowRight size={16} className="ml-2" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 h-12 px-7">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────── */}
      <footer className="bg-slate-900 text-slate-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <SevenOceansLogo variant="light" size="sm" />
          <p className="text-xs">© 2025 Seven Oceans Group · <a href="https://7og.co" className="hover:text-sky-400 transition-colors">7og.co</a></p>
          <div className="flex gap-4 text-xs">
            <Link href="/login" className="hover:text-sky-400 transition-colors">Sign In</Link>
            <Link href="/register" className="hover:text-sky-400 transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

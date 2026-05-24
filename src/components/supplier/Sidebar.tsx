"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Package, TrendingUp, ChevronRight } from "lucide-react";
import { SevenOceansLogo } from "@/components/ui/logo";

const navItems = [
  { href: "/supplier/dashboard", label: "Dashboard",     icon: LayoutDashboard, exact: true },
  { href: "/supplier/materials", label: "My Materials",  icon: Package },
  { href: "/supplier/bids",      label: "My Price Bids", icon: TrendingUp },
];

export function SupplierSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-brand-900">
      <div className="flex items-center px-6 py-5 border-b border-white/10">
        <SevenOceansLogo variant="light" size="md" />
      </div>

      <div className="px-6 pt-5 pb-2">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-white/30">
          Supplier Portal
        </p>
      </div>

      <nav className="flex-1 px-3 overflow-y-auto">
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group",
                    active
                      ? "bg-gold-500/15 text-gold-400 border border-gold-500/20"
                      : "text-white/55 hover:bg-white/5 hover:text-white/90"
                  )}
                >
                  <item.icon
                    size={17}
                    className={cn("shrink-0", active ? "text-gold-400" : "text-white/35 group-hover:text-white/70")}
                  />
                  <span className="flex-1">{item.label}</span>
                  {active && <ChevronRight size={13} className="text-gold-400/60" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-6 py-4 border-t border-white/10">
        <div className="h-px w-8 bg-gold-500/40 mb-3 rounded-full" />
        <p className="text-[11px] text-white/25">© 2025 Seven Oceans Group</p>
      </div>
    </aside>
  );
}

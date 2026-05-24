"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  FlaskConical,
  ShoppingCart,
  Users,
  Handshake,
  Settings,
  ChevronRight,
  Truck,
  TrendingUp,
} from "lucide-react";
import { SevenOceansLogo } from "@/components/ui/logo";

const navItems = [
  { href: "/admin",                label: "Dashboard",           icon: LayoutDashboard, exact: true },
  { href: "/admin/materials",      label: "Materials & Pricing", icon: FlaskConical },
  { href: "/admin/supplier-bids",  label: "Supplier Bids",       icon: TrendingUp },
  { href: "/admin/suppliers",      label: "Suppliers",           icon: Truck },
  { href: "/admin/products",       label: "Products",            icon: Package },
  { href: "/admin/orders",         label: "Orders",              icon: ShoppingCart },
  { href: "/admin/customers",      label: "Customers",           icon: Users },
  { href: "/admin/negotiations",   label: "Negotiations",        icon: Handshake },
  { href: "/admin/settings",       label: "Settings",            icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-brand-900">
      {/* Logo */}
      <div className="flex items-center px-6 py-5 border-b border-white/10">
        <SevenOceansLogo variant="light" size="md" />
      </div>

      {/* Section label */}
      <div className="px-6 pt-5 pb-2">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-white/30">
          Admin Portal
        </p>
      </div>

      {/* Navigation */}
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
                    className={cn(
                      "shrink-0 transition-colors",
                      active ? "text-gold-400" : "text-white/35 group-hover:text-white/70"
                    )}
                  />
                  <span className="flex-1">{item.label}</span>
                  {active && <ChevronRight size={13} className="text-gold-400/60" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-white/10">
        <div className="h-px w-8 bg-gold-500/40 mb-3 rounded-full" />
        <p className="text-[11px] text-white/25">© 2025 Seven Oceans Group</p>
        <p className="text-[10px] text-white/20">7og.co</p>
      </div>
    </aside>
  );
}

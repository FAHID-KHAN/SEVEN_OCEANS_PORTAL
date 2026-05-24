"use client";

import { useSession, signOut } from "next-auth/react";
import { Bell, LogOut, User, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
}

export function AdminHeader({ title, subtitle }: AdminHeaderProps) {
  const { data: session } = useSession();

  const initials = session?.user?.name
    ?.split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() ?? "?";

  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-6 sticky top-0 z-40 shadow-brand-sm">
      <div>
        <h1 className="text-base font-semibold text-brand-900">{title}</h1>
        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2">
        {/* Bell */}
        <Button variant="ghost" size="icon" className="relative hover:bg-brand-50 rounded-lg">
          <Bell size={17} className="text-gray-500" />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-gold-500 rounded-full" />
        </Button>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-2 h-9 px-2 hover:bg-brand-50 rounded-lg"
            >
              <div className="w-7 h-7 rounded-full bg-brand-900 flex items-center justify-center text-gold-400 text-[11px] font-bold">
                {initials}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold text-brand-900 leading-none">
                  {session?.user?.name}
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5 capitalize">
                  {session?.user?.role?.toLowerCase().replace("_", " ")}
                </p>
              </div>
              <ChevronDown size={13} className="text-gray-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 shadow-brand-md">
            <DropdownMenuLabel className="pb-1">
              <p className="font-semibold text-brand-900">{session?.user?.name}</p>
              <p className="text-xs text-gray-500 font-normal truncate">{session?.user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer">
              <User size={14} className="mr-2 text-gray-400" /> Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              <LogOut size={14} className="mr-2" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

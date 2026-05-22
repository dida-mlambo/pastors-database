"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Plane,
  Bell,
  Shield,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { BrandLockup } from "@/components/brand/logo";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/pastors", label: "Pastors", icon: Users },
  { href: "/travel", label: "Travel", icon: Plane },
  { href: "/reminders", label: "Reminders", icon: Bell },
  { href: "/audit", label: "Audit log", icon: Shield },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ userName, role }: { userName: string; role: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="relative flex w-[var(--sidebar-width)] shrink-0 flex-col bg-gradient-to-b from-sea-800 via-sea-700 to-sea-900 text-white shadow-sidebar">
      <div className="accent-bar shrink-0" />
      <div className="border-b border-white/15 px-4 py-5">
        <BrandLockup tagline="Assemblies of God" size="md" variant="dark" />
      </div>

      <nav className="flex-1 space-y-0.5 p-3">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-sea-200">
          Menu
        </p>
        {links.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href ||
            (href !== "/dashboard" && pathname.startsWith(`${href}/`)) ||
            (href === "/dashboard" && pathname === "/dashboard");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-white text-sea-800 shadow-md"
                  : "text-white/90 hover:bg-white/15 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  active ? "text-sea-600" : "text-sea-200 group-hover:text-white"
                )}
              />
              {label}
              {active && (
                <span className="ml-auto h-2 w-2 rounded-full bg-sea-400" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/15 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3 ring-1 ring-white/20">
          <Avatar name={userName} size="sm" className="ring-2 ring-sea-300/50" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{userName}</p>
            <p className="text-xs capitalize text-sea-100">{role.replace("_", " ")}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm text-white/80 transition hover:bg-white/15 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

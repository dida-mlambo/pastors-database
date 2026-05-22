"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

const LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  pastors: "Pastors",
  travel: "Travel",
  reminders: "Reminders",
  audit: "Audit log",
  settings: "Settings",
};

export function TopBar({ churchName }: { churchName?: string }) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const crumbs = segments.map((seg, i) => {
    const href = "/" + segments.slice(0, i + 1).join("/");
    const isUuid = /^[0-9a-f-]{36}$/i.test(seg);
    const label = isUuid ? "Profile" : LABELS[seg] ?? seg;
    return { href, label, isLast: i === segments.length - 1 };
  });

  return (
    <header className="sticky top-0 z-20 border-b border-sea-100 bg-white px-6 py-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
          <Link
            href="/dashboard"
            className="rounded-lg p-1 text-sea-500 transition hover:bg-sea-50 hover:text-sea-700"
          >
            <Home className="h-4 w-4" />
          </Link>
          {crumbs.map((crumb) => (
            <span key={crumb.href} className="flex items-center gap-1">
              <ChevronRight className="h-4 w-4 text-sea-200" />
              {crumb.isLast ? (
                <span className="font-semibold text-sea-900">{crumb.label}</span>
              ) : (
                <Link
                  href={crumb.href}
                  className="text-sea-600 transition hover:text-sea-800"
                >
                  {crumb.label}
                </Link>
              )}
            </span>
          ))}
        </nav>
        {churchName && (
          <p className="hidden rounded-full bg-sea-50 px-3 py-1 text-xs font-semibold text-sea-700 sm:block">
            {churchName}
          </p>
        )}
      </div>
    </header>
  );
}

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  href,
  icon: Icon,
  accent = "brand",
  description,
}: {
  label: string;
  value: number | string;
  href: string;
  icon: LucideIcon;
  accent?: "brand" | "accent" | "emerald" | "amber" | "rose" | "sea" | "sea-light" | "sea-dark";
  description?: string;
}) {
  const accents = {
    brand: "from-sea-600 to-sea-500",
    accent: "from-sea-400 to-sea-300",
    emerald: "from-sea-600 to-sea-500",
    amber: "from-sea-400 to-sea-300",
    rose: "from-sea-700 to-sea-600",
    sea: "from-sea-600 to-sea-500",
    "sea-light": "from-sea-400 to-sea-300",
    "sea-dark": "from-sea-800 to-sea-700",
  };

  return (
    <Link href={href} className="group block animate-slide-up">
      <div className="card-interactive relative overflow-hidden p-5">
        <div className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 rounded-full bg-sea-50 opacity-0 transition group-hover:opacity-100" aria-hidden />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-sea-600">{label}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-sea-950">{value}</p>
            {description && (
              <p className="mt-1 text-xs text-sea-400">{description}</p>
            )}
          </div>
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
              accents[accent]
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-4 text-xs font-medium text-sea-500 opacity-0 transition group-hover:opacity-100">
          View details →
        </p>
      </div>
    </Link>
  );
}

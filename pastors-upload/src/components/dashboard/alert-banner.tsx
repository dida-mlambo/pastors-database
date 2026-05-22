import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";

export function AlertBanner({
  count,
  message,
  href,
}: {
  count: number;
  message: string;
  href: string;
}) {
  if (count === 0) return null;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-sea-200 bg-gradient-to-r from-sea-50 to-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3 sm:items-center">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sea-600 text-white">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold text-sea-900">
            {count} urgent {count === 1 ? "item needs" : "items need"} attention
          </p>
          <p className="text-sm text-sea-700">{message}</p>
        </div>
      </div>
      <Link
        href={href}
        className="inline-flex items-center justify-center gap-1 rounded-xl bg-sea-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sea-700"
      >
        Review now
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Fixed locale so server HTML matches client hydration */
const DATE_LOCALE = "en-US";

/** Parse YYYY-MM-DD (and ISO strings) as a local calendar date — avoids UTC day shift */
export function parseCalendarDate(date: string | Date): Date {
  if (date instanceof Date) return date;
  const dateOnly = date.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) {
    const [y, m, d] = dateOnly.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(date);
}

export function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Value for `<input type="date" />` — stable across server and client */
export function toDateInputValue(value: string | null | undefined): string {
  if (!value) return "";
  return value.slice(0, 10);
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? parseCalendarDate(date) : date;
  return d.toLocaleDateString(DATE_LOCALE, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatLongDate(date: Date = new Date()): string {
  return date.toLocaleDateString(DATE_LOCALE, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString(DATE_LOCALE, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function pastorDisplayName(p: {
  title?: string | null;
  first_name: string;
  last_name: string;
  preferred_name?: string | null;
}): string {
  const name = p.preferred_name ?? `${p.first_name} ${p.last_name}`;
  return p.title ? `${p.title} ${name}` : name;
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function daysUntil(dateStr: string): number {
  const target = parseCalendarDate(dateStr);
  const today = startOfToday();
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDaysLabel(days: number): string {
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `${days} days`;
}

export type UrgencyLevel = "critical" | "warning" | "soon" | "normal" | "overdue";

export function getUrgency(days: number): UrgencyLevel {
  if (days < 0) return "overdue";
  if (days <= 7) return "critical";
  if (days <= 30) return "warning";
  if (days <= 60) return "soon";
  return "normal";
}

export function urgencyStyles(level: UrgencyLevel): {
  row: string;
  badge: string;
  dot: string;
} {
  const map: Record<UrgencyLevel, { row: string; badge: string; dot: string }> = {
    overdue: {
      row: "bg-red-50/80 border-red-100",
      badge: "bg-red-100 text-red-800 ring-red-200",
      dot: "bg-red-500",
    },
    critical: {
      row: "bg-red-50/50 border-red-50",
      badge: "bg-red-50 text-red-700 ring-red-100",
      dot: "bg-red-400",
    },
    warning: {
      row: "bg-amber-50/50 border-amber-50",
      badge: "bg-amber-50 text-amber-800 ring-amber-100",
      dot: "bg-amber-400",
    },
    soon: {
      row: "bg-brand-50/50 border-brand-100",
      badge: "bg-brand-100 text-brand-700 ring-brand-200",
      dot: "bg-brand-400",
    },
    normal: {
      row: "bg-white border-brand-100",
      badge: "bg-brand-50 text-brand-600 ring-brand-100",
      dot: "bg-brand-300",
    },
  };
  return map[level];
}

/** @deprecated use getUrgency + urgencyStyles */
export function urgencyClass(days: number): string {
  const level = getUrgency(days);
  if (level === "overdue" || level === "critical") return "text-red-700 bg-red-50";
  if (level === "warning") return "text-amber-800 bg-amber-50";
  return "text-brand-700 bg-brand-50";
}

export function eventTypeLabel(type: string): string {
  return type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

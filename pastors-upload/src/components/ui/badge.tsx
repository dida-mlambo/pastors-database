import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "accent" | "muted";

const variants: Record<BadgeVariant, string> = {
  default: "bg-sea-50 text-sea-800 ring-sea-200",
  success: "bg-sea-50 text-sea-800 ring-sea-300",
  warning: "bg-sea-100 text-sea-900 ring-sea-200",
  danger: "bg-red-50 text-red-800 ring-red-200",
  accent: "bg-sea-100 text-sea-900 ring-sea-300",
  muted: "bg-white text-sea-600 ring-sea-100",
};

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

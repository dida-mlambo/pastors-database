import { cn } from "@/lib/utils";

const LOGO_SRC = "/images/assemblies-of-god-logo.png";

export function AssembliesOfGodLogo({
  size = "md",
  className,
  priority,
}: {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  priority?: boolean;
}) {
  const sizes = {
    sm: { w: 40, h: 48, box: "h-12 w-10" },
    md: { w: 52, h: 64, box: "h-16 w-14" },
    lg: { w: 72, h: 88, box: "h-20 w-16" },
    xl: { w: 96, h: 120, box: "h-28 w-24" },
  };
  const s = sizes[size];

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-lg bg-white",
        s.box,
        className
      )}
    >
      {/* Native img avoids Next/Image hydration mismatches in client layouts */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGO_SRC}
        alt="Assemblies of God"
        width={s.w}
        height={s.h}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="h-full w-full object-contain object-center p-0.5"
      />
    </div>
  );
}

export function BrandLockup({
  appName,
  tagline = "Pastors & Family CRM",
  size = "md",
  variant = "dark",
  className,
}: {
  appName?: string;
  tagline?: string;
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light";
  className?: string;
}) {
  const name = appName ?? process.env.NEXT_PUBLIC_APP_NAME ?? "Pastors & Family CRM";
  const text = variant === "dark" ? "text-white" : "text-brand-950";
  const sub = variant === "dark" ? "text-brand-300" : "text-brand-500";

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <AssembliesOfGodLogo size={size} priority />
      <div className="min-w-0">
        <p className={cn("truncate text-sm font-semibold leading-tight", text)}>{name}</p>
        <p className={cn("text-xs", sub)}>{tagline}</p>
      </div>
    </div>
  );
}

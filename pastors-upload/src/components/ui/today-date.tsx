"use client";

import { useEffect, useState } from "react";
import { formatLongDate } from "@/lib/utils";

/** Renders today's date on the client only — avoids SSR/client timezone hydration mismatch */
export function TodayDate() {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    setLabel(formatLongDate());
  }, []);

  return (
    <span suppressHydrationWarning>
      {label ?? "\u00a0"}
    </span>
  );
}

"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { pastorDisplayName, getInitials } from "@/lib/utils";
import { slideStyleForIndex } from "@/lib/pastors/defaults";
import type { Pastor } from "@/types/database";

export function PastorCarousel({ pastors }: { pastors: Pastor[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scroll(dir: "left" | "right") {
    const el = scrollRef.current;
    if (!el) return;
    const amount = 280;
    el.scrollBy({ left: dir === "left" ? -amount : amount, behavior: "smooth" });
  }

  if (pastors.length === 0) return null;

  return (
    <section className="relative">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-sea-700">
          Pastor directory
        </h2>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => scroll("left")}
            className="rounded-lg border border-sea-100 bg-white p-2 text-sea-600 shadow-sm hover:bg-sea-50"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            className="rounded-lg border border-sea-100 bg-white p-2 text-sea-600 shadow-sm hover:bg-sea-50"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 scrollbar-thin"
        style={{ scrollbarColor: "#99f6e4 transparent" }}
      >
        {pastors.map((p, i) => {
          const style = slideStyleForIndex(i);
          const name = pastorDisplayName(p);
          return (
            <Link
              key={p.id}
              href={`/pastors/${p.id}`}
              className={`group relative min-w-[240px] max-w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl p-5 shadow-lg ring-2 transition hover:scale-[1.02] hover:shadow-xl ${style.bg} ${style.ring}`}
            >
              <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-lg font-bold text-white ring-2 ring-white/30">
                {getInitials(name)}
              </div>
              <p className="mt-4 text-lg font-bold leading-tight text-white">{name}</p>
              <p className="mt-1 text-sm text-white/80">{p.position ?? "Pastor"}</p>
              {p.district && (
                <p className="mt-0.5 text-xs text-white/70">{p.district}</p>
              )}
              <span
                className={`mt-4 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
              >
                {p.is_active ? "Active" : "Inactive"}
              </span>
              <p className="mt-3 text-xs font-medium text-white/90 opacity-0 transition group-hover:opacity-100">
                View profile →
              </p>
            </Link>
          );
        })}

        {/* Add more slide */}
        <Link
          href="/pastors"
          className="flex min-w-[200px] max-w-[200px] shrink-0 snap-start flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sea-300 bg-sea-50/80 p-5 text-center transition hover:border-sea-400 hover:bg-sea-50"
        >
          <p className="text-sm font-semibold text-sea-800">+ Add another pastor</p>
          <p className="mt-1 text-xs text-sea-600">Quick add on Pastors page</p>
        </Link>
      </div>
    </section>
  );
}

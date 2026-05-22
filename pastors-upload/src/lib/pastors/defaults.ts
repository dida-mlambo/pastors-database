export const DEFAULT_PASTORS = [
  { title: "Rev.", first_name: "Gift", last_name: "Mangwana" },
  { title: "Rev.", first_name: "Phillip", last_name: "Bhunu" },
  { title: "Rev.", first_name: "Kelvin", last_name: "Mulambo" },
  { title: "Rev.", first_name: "Shame", last_name: "Misi" },
  { title: "Rev.", first_name: "Tsungayi", last_name: "Chinyama" },
  { title: "Rev.", first_name: "Simbarashe", last_name: "Chikosi" },
] as const;

/** Rotating card gradients for pastor slides */
export const PASTOR_SLIDE_STYLES = [
  {
    bg: "bg-gradient-to-br from-sea-600 via-sea-500 to-teal-400",
    ring: "ring-sea-300/50",
    badge: "bg-white/25 text-white",
  },
  {
    bg: "bg-gradient-to-br from-teal-700 via-cyan-600 to-sea-400",
    ring: "ring-cyan-300/50",
    badge: "bg-white/25 text-white",
  },
  {
    bg: "bg-gradient-to-br from-emerald-600 via-teal-500 to-cyan-400",
    ring: "ring-emerald-300/50",
    badge: "bg-white/25 text-white",
  },
  {
    bg: "bg-gradient-to-br from-sky-600 via-sea-500 to-teal-300",
    ring: "ring-sky-300/50",
    badge: "bg-white/25 text-white",
  },
  {
    bg: "bg-gradient-to-br from-sea-700 via-teal-600 to-emerald-400",
    ring: "ring-teal-300/50",
    badge: "bg-white/25 text-white",
  },
  {
    bg: "bg-gradient-to-br from-cyan-700 via-sea-600 to-teal-400",
    ring: "ring-sea-200/60",
    badge: "bg-white/25 text-white",
  },
];

export function slideStyleForIndex(index: number) {
  return PASTOR_SLIDE_STYLES[index % PASTOR_SLIDE_STYLES.length];
}

import Link from "next/link";
import { UserPlus, Plane, Bell, Users } from "lucide-react";

const actions = [
  {
    href: "/pastors",
    label: "Add pastor",
    description: "New profile",
    icon: UserPlus,
    color: "bg-brand-100 text-brand-700",
  },
  {
    href: "/travel",
    label: "Plan travel",
    description: "Schedule trip",
    icon: Plane,
    color: "bg-sky-50 text-sky-700",
  },
  {
    href: "/reminders",
    label: "Reminders",
    description: "View log",
    icon: Bell,
    color: "bg-amber-50 text-amber-700",
  },
  {
    href: "/pastors",
    label: "Directory",
    description: "All pastors",
    icon: Users,
    color: "bg-emerald-50 text-emerald-700",
  },
];

export function QuickActions() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {actions.map((action) => (
        <Link
          key={action.label}
          href={action.href}
          className="group flex flex-col items-center rounded-2xl border border-brand-100 bg-white p-4 text-center shadow-card transition hover:border-brand-200 hover:shadow-card-hover"
        >
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl transition group-hover:scale-105 ${action.color}`}
          >
            <action.icon className="h-5 w-5" />
          </div>
          <span className="mt-3 text-sm font-semibold text-brand-900">{action.label}</span>
          <span className="text-xs text-brand-400">{action.description}</span>
        </Link>
      ))}
    </div>
  );
}

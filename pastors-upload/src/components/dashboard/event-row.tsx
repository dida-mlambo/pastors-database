import Link from "next/link";
import { Cake, Heart, FileWarning, Plane, ChevronRight } from "lucide-react";
import {
  cn,
  daysUntil,
  formatDate,
  formatDaysLabel,
  getUrgency,
  urgencyStyles,
  eventTypeLabel,
} from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";

export function EventRow({
  eventType,
  personName,
  eventDate,
  pastorId,
}: {
  eventType: string;
  personName: string;
  eventDate: string;
  pastorId: string;
}) {
  const days = daysUntil(eventDate);
  const urgency = getUrgency(days);
  const styles = urgencyStyles(urgency);
  const Icon = eventIcons[eventType] ?? Plane;

  return (
    <Link
      href={`/pastors/${pastorId}`}
      className={cn(
        "group flex items-center gap-4 rounded-xl border px-4 py-3 transition hover:shadow-sm",
        styles.row
      )}
    >
      <Avatar name={personName} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-brand-900">{personName}</p>
        <p className="flex items-center gap-1.5 text-xs text-brand-500">
          <Icon className="h-3.5 w-3.5" />
          {eventTypeLabel(eventType)}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-medium text-brand-800">{formatDate(eventDate)}</p>
        <span
          className={cn(
            "mt-0.5 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset",
            styles.badge
          )}
        >
          {formatDaysLabel(days)}
        </span>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-brand-300 opacity-0 transition group-hover:opacity-100" />
    </Link>
  );
}

const eventIcons: Record<string, typeof Cake> = {
  birthday: Cake,
  anniversary: Heart,
  passport_expiry: FileWarning,
};

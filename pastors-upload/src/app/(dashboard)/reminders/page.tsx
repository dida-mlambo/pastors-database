import { createClient } from "@/lib/supabase/server";
import { formatDate, eventTypeLabel } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Bell, Clock, Mail } from "lucide-react";

export default async function RemindersPage() {
  const supabase = await createClient();

  const [{ data: settings }, { data: logs }] = await Promise.all([
    supabase.from("reminder_settings").select("*").order("reminder_type"),
    supabase
      .from("reminder_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reminders"
        description="Automated email & SMS for passports, birthdays, anniversaries, and travel prep."
      >
        <div className="flex items-center gap-2 rounded-xl bg-brand-100/80 px-3 py-2 text-xs font-medium text-brand-700">
          <Clock className="h-4 w-4" />
          Daily at 06:00 UTC
        </div>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(settings ?? []).map((s) => (
          <div key={s.id} className="card">
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
                <Bell className="h-5 w-5 text-amber-700" />
              </div>
              <Badge variant={s.is_enabled ? "success" : "muted"}>
                {s.is_enabled ? "On" : "Off"}
              </Badge>
            </div>
            <h3 className="mt-3 font-semibold text-brand-900">
              {eventTypeLabel(s.reminder_type)}
            </h3>
            <p className="mt-1 text-sm text-brand-500">
              <span className="font-medium text-brand-700">{s.days_before.join(", ")}</span> days
              before
            </p>
            <p className="mt-2 flex items-center gap-1 text-xs capitalize text-brand-400">
              <Mail className="h-3.5 w-3.5" />
              {s.channel}
            </p>
          </div>
        ))}
      </div>

      <section className="card">
        <div className="card-header !-mx-6 !-mt-6">
          <h2 className="font-semibold text-brand-900">Delivery log</h2>
          <span className="text-sm text-brand-400">{(logs ?? []).length} recent</span>
        </div>
        <ul className="divide-y divide-brand-100">
          {(logs ?? []).map((log) => (
            <li key={log.id} className="flex items-start justify-between gap-4 py-4 first:pt-0">
              <div className="min-w-0">
                <p className="font-medium text-brand-900">{log.subject}</p>
                <p className="mt-0.5 text-xs text-brand-500">
                  {eventTypeLabel(log.reminder_type)} · scheduled {formatDate(log.scheduled_for)}
                  {log.sent_at && ` · sent ${formatDate(log.sent_at)}`}
                </p>
              </div>
              <Badge
                variant={
                  log.status === "sent"
                    ? "success"
                    : log.status === "failed"
                      ? "danger"
                      : "muted"
                }
              >
                {log.status}
              </Badge>
            </li>
          ))}
          {(logs ?? []).length === 0 && (
            <li className="py-12 text-center text-sm text-brand-500">
              No reminders logged yet.
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}

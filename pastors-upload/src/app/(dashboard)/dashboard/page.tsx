import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  formatDate,
  daysUntil,
  pastorDisplayName,
  getUrgency,
} from "@/lib/utils";
import {
  Users,
  FileText,
  Calendar,
  Send,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { EventRow } from "@/components/dashboard/event-row";
import { AlertBanner } from "@/components/dashboard/alert-banner";
import { DocumentsOverview } from "@/components/dashboard/documents-overview";
import { PastorCarousel } from "@/components/pastors/pastor-carousel";
import { TodayDate } from "@/components/ui/today-date";
import { CalendarDays, Inbox } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [{ count: pastorCount }, { count: passportCount }, { data: events }, { data: recentLogs }] =
    await Promise.all([
      supabase.from("pastors").select("*", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("passports").select("*", { count: "exact", head: true }),
      supabase.from("upcoming_events").select("*").order("event_date", { ascending: true }).limit(8),
      supabase
        .from("reminder_logs")
        .select("subject, status, sent_at, reminder_type, created_at")
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

  const { data: expiringPassports } = await supabase
    .from("passports")
    .select("id, expiry_date, pastor_id, family_member_id, owner_type")
    .gte("expiry_date", new Date().toISOString().slice(0, 10))
    .lte(
      "expiry_date",
      new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    )
    .order("expiry_date", { ascending: true })
    .limit(8);

  const { data: pastors } = await supabase
    .from("pastors")
    .select("*")
    .eq("is_active", true)
    .order("last_name");
  const pastorMap = new Map((pastors ?? []).map((p) => [p.id, p]));

  const urgentPassportCount = (expiringPassports ?? []).filter(
    (pp) => getUrgency(daysUntil(pp.expiry_date)) === "critical" || getUrgency(daysUntil(pp.expiry_date)) === "overdue"
  ).length;

  const sentCount = recentLogs?.filter((l) => l.status === "sent").length ?? 0;

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome back`}
        description={<TodayDate />}
      >
        <Link href="/pastors" className="btn-secondary hidden sm:inline-flex">
          View all pastors
        </Link>
      </PageHeader>

      {(pastors ?? []).length > 0 && <PastorCarousel pastors={pastors ?? []} />}

      <AlertBanner
        count={urgentPassportCount}
        message="Passports expiring within 7 days — renew before travel."
        href="/pastors"
      />

      <section>
        <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Active pastors"
            value={pastorCount ?? 0}
            href="/pastors"
            icon={Users}
            accent="sea"
            description="In ministry directory"
          />
          <StatCard
            label="Passports on file"
            value={passportCount ?? 0}
            href="/pastors"
            icon={FileText}
            accent="sea-dark"
            description="Encrypted records"
          />
          <StatCard
            label="Upcoming events"
            value={events?.length ?? 0}
            href="/reminders"
            icon={Calendar}
            accent="sea-light"
            description="Birthdays & more"
          />
          <StatCard
            label="Reminders sent"
            value={sentCount}
            href="/reminders"
            icon={Send}
            accent="sea"
            description="Recent deliveries"
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-sea-700">
          Quick actions
        </h2>
        <QuickActions />
      </section>

      <DocumentsOverview />

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <div className="card h-full">
            <div className="card-header !-mx-6 !-mt-6">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-brand-600" />
                <h2 className="font-semibold text-brand-900">Upcoming events</h2>
              </div>
              <Link href="/reminders" className="btn-ghost text-xs">
                All reminders
              </Link>
            </div>
            <div className="space-y-2">
              {(events ?? []).length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No upcoming events"
                  description="Add pastor birthdays and anniversaries to see them here."
                  action={
                    <Link href="/pastors" className="btn-primary">
                      Add a pastor
                    </Link>
                  }
                />
              ) : (
                (events ?? []).map((ev, i) => (
                  <EventRow
                    key={`${ev.event_type}-${ev.pastor_id}-${i}`}
                    eventType={ev.event_type}
                    personName={ev.person_name}
                    eventDate={ev.event_date}
                    pastorId={ev.pastor_id}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6 xl:col-span-2">
          <div className="card">
            <div className="card-header !-mx-6 !-mt-6">
              <h2 className="font-semibold text-brand-900">Passport alerts</h2>
              <Badge variant={urgentPassportCount > 0 ? "danger" : "success"}>
                {expiringPassports?.length ?? 0} in 90d
              </Badge>
            </div>
            <ul className="space-y-2">
              {(expiringPassports ?? []).length === 0 ? (
                <li className="py-6 text-center text-sm text-brand-500">
                  All passports look good for the next 90 days.
                </li>
              ) : (
                (expiringPassports ?? []).slice(0, 5).map((pp) => {
                  const pastor = pp.pastor_id ? pastorMap.get(pp.pastor_id) : null;
                  const name = pastor ? pastorDisplayName(pastor) : "Family member";
                  const days = daysUntil(pp.expiry_date);
                  return (
                    <li key={pp.id}>
                      <Link
                        href={pp.pastor_id ? `/pastors/${pp.pastor_id}` : "/pastors"}
                        className="flex items-center justify-between rounded-xl border border-brand-100 px-3 py-2.5 text-sm transition hover:bg-brand-50"
                      >
                        <span className="font-medium text-brand-800">{name}</span>
                        <span className="text-brand-500">
                          {formatDate(pp.expiry_date)} · {days}d
                        </span>
                      </Link>
                    </li>
                  );
                })
              )}
            </ul>
            {(expiringPassports?.length ?? 0) > 0 && (
              <Link
                href="/pastors"
                className="mt-4 block text-center text-sm font-medium text-brand-600 hover:text-brand-900"
              >
                Manage passports →
              </Link>
            )}
          </div>

          <div className="card">
            <div className="card-header !-mx-6 !-mt-6">
              <div className="flex items-center gap-2">
                <Inbox className="h-5 w-5 text-brand-600" />
                <h2 className="font-semibold text-brand-900">Reminder activity</h2>
              </div>
            </div>
            <ul className="divide-y divide-brand-100">
              {(recentLogs ?? []).map((log, i) => (
                <li key={i} className="flex items-start justify-between gap-2 py-3 first:pt-0">
                  <p className="line-clamp-2 text-sm text-brand-800">{log.subject}</p>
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
              {(recentLogs ?? []).length === 0 && (
                <li className="py-6 text-center text-sm text-brand-500">
                  No reminders sent yet. Cron runs daily at 06:00 UTC.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

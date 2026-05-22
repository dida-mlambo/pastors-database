import { createClient } from "@/lib/supabase/server";
import { createTravelPlan } from "@/app/actions/pastors";
import { formatDate, pastorDisplayName, daysUntil } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { Plane, Plus } from "lucide-react";

const statusVariant: Record<string, "default" | "success" | "warning" | "muted" | "accent"> = {
  planned: "muted",
  confirmed: "success",
  in_progress: "accent",
  completed: "default",
  cancelled: "warning",
};

export default async function TravelPage() {
  const supabase = await createClient();
  const { data: pastors } = await supabase
    .from("pastors")
    .select("id, first_name, last_name, title, preferred_name")
    .eq("is_active", true)
    .order("last_name");

  const { data: trips } = await supabase
    .from("travel_plans")
    .select("*, pastors(first_name, last_name, title, preferred_name)")
    .order("departure_date", { ascending: true });

  const upcoming = (trips ?? []).filter((t) => daysUntil(t.departure_date) >= 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Travel"
        description={`${upcoming.length} upcoming trip${upcoming.length !== 1 ? "s" : ""} · travel-prep reminders enabled`}
      />

      <details className="card group">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-brand-800 marker:content-none">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
            <Plus className="h-4 w-4" />
          </span>
          Schedule new trip
        </summary>
        <form action={createTravelPlan} className="mt-6 grid gap-4 border-t border-brand-100 pt-6 sm:grid-cols-2">
          <div>
            <label className="label">Pastor</label>
            <select name="pastor_id" required className="input">
              <option value="">Select pastor…</option>
              {(pastors ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {pastorDisplayName(p)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Destination</label>
            <input name="destination" required className="input" placeholder="City, country" />
          </div>
          <div>
            <label className="label">Departure</label>
            <input name="departure_date" type="date" required className="input" />
          </div>
          <div>
            <label className="label">Return</label>
            <input name="return_date" type="date" className="input" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Purpose</label>
            <input name="purpose" className="input" placeholder="Conference, mission, leave…" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="needs_visa" className="rounded border-brand-300" />
            Visa required
          </label>
          <input name="emergency_contact" placeholder="Emergency contact" className="input" />
          <button type="submit" className="btn-primary sm:col-span-2">
            Save travel plan
          </button>
        </form>
      </details>

      {(trips ?? []).length === 0 ? (
        <EmptyState
          icon={Plane}
          title="No travel planned"
          description="Add a trip to trigger automated travel-preparation reminders."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(trips ?? []).map((t) => {
            const p = t.pastors as {
              first_name: string;
              last_name: string;
              title?: string;
              preferred_name?: string;
            } | null;
            const name = p ? pastorDisplayName(p) : "Unknown";
            const days = daysUntil(t.departure_date);
            return (
              <article key={t.id} className="card-interactive flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant={statusVariant[t.status] ?? "default"}>
                    {t.status.replace("_", " ")}
                  </Badge>
                  {days >= 0 && days <= 30 && (
                    <span className="text-xs font-semibold text-amber-700">
                      {days === 0 ? "Today" : `${days}d`}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-lg font-bold text-brand-950">{t.destination}</h3>
                <p className="text-sm text-brand-500">{t.purpose ?? "No purpose listed"}</p>
                <div className="mt-4 flex items-center gap-3 border-t border-brand-100 pt-4">
                  <Avatar name={name} size="sm" />
                  <div>
                    <p className="text-sm font-medium text-brand-800">{name}</p>
                    <p className="text-xs text-brand-400">
                      {formatDate(t.departure_date)}
                      {t.return_date && ` → ${formatDate(t.return_date)}`}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

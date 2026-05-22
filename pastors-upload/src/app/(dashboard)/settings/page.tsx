import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Building2, User, CheckCircle2 } from "lucide-react";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: church } = await supabase.from("church_settings").select("*").limit(1).single();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .single();

  const checklist = [
    "Supabase project + migration SQL",
    ".env.local from .env.example",
    "PASSPORT_ENCRYPTION_KEY generated",
    "Resend API for email reminders",
    "Vercel deploy + CRON_SECRET",
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Church profile, account, and setup checklist." />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100">
              <Building2 className="h-5 w-5 text-brand-700" />
            </div>
            <h2 className="font-semibold text-brand-900">Church</h2>
          </div>
          <dl className="mt-5 space-y-4">
            {[
              ["Name", church?.name],
              ["Timezone", church?.timezone],
              ["Travel prep lead", `${church?.travel_prep_days_before ?? 14} days before`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between border-b border-brand-50 pb-3 text-sm last:border-0">
                <dt className="text-brand-500">{label}</dt>
                <dd className="font-medium text-brand-900">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="card">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-light/50">
              <User className="h-5 w-5 text-accent-dark" />
            </div>
            <h2 className="font-semibold text-brand-900">Your account</h2>
          </div>
          <dl className="mt-5 space-y-4">
            <div className="flex justify-between text-sm">
              <dt className="text-brand-500">Email</dt>
              <dd className="font-medium text-brand-900">{profile?.email}</dd>
            </div>
            <div className="flex justify-between text-sm">
              <dt className="text-brand-500">Role</dt>
              <dd>
                <Badge variant="accent" className="capitalize">
                  {profile?.role?.replace("_", " ")}
                </Badge>
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="card">
        <h2 className="font-semibold text-brand-900">Setup checklist</h2>
        <ul className="mt-4 space-y-2">
          {checklist.map((item) => (
            <li key={item} className="flex items-center gap-3 text-sm text-brand-700">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-300" />
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

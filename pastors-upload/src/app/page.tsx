import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { BrandLockup } from "@/components/brand/logo";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/dashboard");

  const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Pastors & Family CRM";

  const features = [
    {
      title: "Pastor profiles",
      desc: "Contact, ministry role, ordination, district, and notes in one place.",
      border: "border-l-sea-500",
    },
    {
      title: "Family & passports",
      desc: "Household members with encrypted passport numbers and expiry tracking.",
      border: "border-l-sea-400",
    },
    {
      title: "Smart reminders",
      desc: "Email and SMS for passports, birthdays, anniversaries, and travel prep.",
      border: "border-l-sea-300",
    },
    {
      title: "Audit & roles",
      desc: "Role-based access with a full audit trail for sensitive changes.",
      border: "border-l-sea-600",
    },
  ];

  return (
    <div className="min-h-screen bg-white dashboard-grid-bg">
      <div className="accent-bar" />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <BrandLockup appName={appName} tagline="Assemblies of God" variant="light" size="md" />
        <div className="flex gap-3">
          <Link href="/login" className="btn-secondary">
            Sign in
          </Link>
          <Link href="/signup" className="btn-primary">
            Get started
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20 pt-8">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-sea-900 sm:text-5xl">
            Care for pastors and families — with timely reminders built in
          </h1>
          <p className="mt-6 text-lg text-sea-700/90">
            A secure church CRM for pastor profiles, family records, encrypted passport
            storage, and automated alerts for expiry dates, birthdays, anniversaries, and
            travel preparation.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/signup" className="btn-primary px-6 py-3">
              Create account
            </Link>
            <Link href="/login" className="btn-secondary px-6 py-3">
              Sign in to dashboard
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className={`card border-l-4 ${f.border} bg-gradient-to-br from-white to-sea-50`}
            >
              <h3 className="font-semibold text-sea-900">{f.title}</h3>
              <p className="mt-2 text-sm text-sea-700/80">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

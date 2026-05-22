"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import { BrandLockup } from "@/components/brand/logo";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setLoading(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    router.push(redirect);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label className="label" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" required className="input" autoComplete="email" />
      </div>
      <div>
        <label className="label" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="input"
          autoComplete="current-password"
        />
      </div>
      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
          {error}
        </div>
      )}
      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Pastors & Family CRM";

  return (
    <div className="flex min-h-screen">
      <div className="hidden flex-1 flex-col justify-between bg-sea-gradient p-12 text-white lg:flex">
        <BrandLockup appName={appName} tagline="Assemblies of God" size="lg" variant="dark" />
        <blockquote className="max-w-md">
          <p className="text-2xl font-semibold leading-snug text-balance">
            Care for pastors and families with clarity and timely reminders.
          </p>
          <p className="mt-4 text-white/80">
            Secure profiles, encrypted passports, and automated alerts — all in one place.
          </p>
        </blockquote>
        <p className="text-sm text-white/60" suppressHydrationWarning>
          © {new Date().getFullYear()} Assemblies of God
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-md animate-fade-in">
          <div className="mb-8 lg:hidden">
            <BrandLockup appName={appName} tagline="Assemblies of God" variant="light" size="md" />
          </div>
          <h1 className="text-2xl font-bold text-sea-950">Welcome back</h1>
          <p className="mt-2 text-sea-600">Sign in to your dashboard</p>
          <div className="mt-8">
            <Suspense fallback={<p className="text-sm text-sea-400">Loading…</p>}>
              <LoginForm />
            </Suspense>
          </div>
          <p className="mt-6 text-center text-sm text-sea-600">
            No account?{" "}
            <Link href="/signup" className="font-semibold text-sea-700 hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { BrandLockup } from "@/components/brand/logo";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Pastors & Family CRM";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    const form = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email: String(form.get("email")),
      password: String(form.get("password")),
      options: {
        data: { full_name: String(form.get("full_name")) },
      },
    });
    setLoading(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    setMessage("Check your email to confirm, then sign in.");
    setTimeout(() => router.push("/login"), 2500);
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden flex-1 flex-col justify-center bg-sea-gradient p-12 text-white lg:flex">
        <BrandLockup appName={appName} tagline="Assemblies of God" size="lg" variant="dark" />
        <p className="mt-12 max-w-sm text-lg text-white/80">
          Set up your church office account. The first user should be promoted to admin in
          Supabase after signup.
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-md animate-fade-in">
          <div className="mb-8 lg:hidden">
            <BrandLockup appName={appName} tagline="Assemblies of God" variant="light" size="md" />
          </div>
          <h1 className="text-2xl font-bold text-sea-950">Create account</h1>
          <p className="mt-2 text-sea-600">Join your church&apos;s CRM</p>
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label className="label" htmlFor="full_name">
                Full name
              </label>
              <input id="full_name" name="full_name" required className="input" />
            </div>
            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input id="email" name="email" type="email" required className="input" />
            </div>
            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                minLength={8}
                required
                className="input"
              />
            </div>
            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
            )}
            {message && (
              <div className="rounded-xl bg-sea-50 px-4 py-3 text-sm text-sea-800">{message}</div>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? "Creating…" : "Create account"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-sea-600">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-sea-700 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

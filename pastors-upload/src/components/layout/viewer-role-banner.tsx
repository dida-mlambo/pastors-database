import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export function ViewerRoleBanner() {
  return (
    <div className="border-b border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50/60 px-6 py-3">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 text-sm text-amber-950">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700" />
        <p>
          <strong>Read-only account.</strong> You can view pastors but cannot edit profiles, upload
          documents, or add family. Ask an admin to set your role to{" "}
          <code className="rounded bg-amber-100/80 px-1">secretary</code> or{" "}
          <code className="rounded bg-amber-100/80 px-1">admin</code> in Supabase, or run migration{" "}
          <code className="rounded bg-amber-100/80 px-1">004_first_user_admin.sql</code> if you are
          the only user.
        </p>
        <Link href="/settings" className="shrink-0 font-semibold text-amber-900 underline">
          Settings
        </Link>
      </div>
    </div>
  );
}

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { FileStack, ChevronRight } from "lucide-react";

export async function DocumentsOverview() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const canView = ["super_admin", "admin", "secretary"].includes(profile?.role ?? "");
  if (!canView) return null;

  const { data: rows } = await supabase
    .from("document_completeness")
    .select("*")
    .order("person_name");

  const incomplete = (rows ?? []).filter(
    (r) => !r.has_passport_copy || !r.has_id_copy || !r.has_birth_certificate
  );

  if ((rows ?? []).length === 0) {
    return null;
  }

  return (
    <section className="card">
      <div className="card-header !-mx-6 !-mt-6">
        <div className="flex items-center gap-2">
          <FileStack className="h-5 w-5 text-brand-600" />
          <h2 className="font-semibold text-brand-900">Document copies</h2>
        </div>
        <Badge variant={incomplete.length === 0 ? "success" : "warning"}>
          {incomplete.length === 0
            ? "All complete"
            : `${incomplete.length} need files`}
        </Badge>
      </div>

      {incomplete.length === 0 ? (
        <p className="text-sm text-brand-600">
          Passport, ID, and birth certificate copies are on file for everyone in the directory.
        </p>
      ) : (
        <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto">
          {incomplete.slice(0, 8).map((row) => {
            const missing = [
              !row.has_passport_copy && "Passport",
              !row.has_id_copy && "ID",
              !row.has_birth_certificate && "Birth cert",
            ].filter(Boolean);

            return (
              <li key={`${row.owner_type}-${row.person_id}`}>
                <Link
                  href={`/pastors/${row.pastor_id}`}
                  className="flex items-center justify-between rounded-xl border border-brand-100 px-4 py-3 text-sm transition hover:border-brand-200 hover:bg-brand-50/50"
                >
                  <div>
                    <p className="font-medium text-brand-900">{row.person_name}</p>
                    <p className="text-xs text-brand-500">
                      Missing: {missing.join(", ")}
                      {row.owner_type === "family_member" && " · Family member"}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-brand-400" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <Link
        href="/pastors"
        className="mt-4 inline-block text-sm font-medium text-brand-600 hover:text-brand-900"
      >
        Open profiles to upload →
      </Link>
    </section>
  );
}

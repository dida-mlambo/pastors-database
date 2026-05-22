import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Shield } from "lucide-react";

export default async function AuditPage() {
  const supabase = await createClient();
  const { data: logs } = await supabase
    .from("audit_logs")
    .select("*, profiles(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit log"
        description="Track sensitive changes. Wire Postgres triggers to log_audit() for full coverage."
      />

      {(logs ?? []).length === 0 ? (
        <EmptyState
          icon={Shield}
          title="No audit entries yet"
          description="Changes to pastors, passports, and settings will appear here once logging is active."
        />
      ) : (
        <div className="table-shell">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50/80 text-xs font-semibold uppercase tracking-wide text-brand-500">
                <th className="px-5 py-3.5 text-left">When</th>
                <th className="px-4 py-3.5 text-left">User</th>
                <th className="px-4 py-3.5 text-left">Action</th>
                <th className="px-4 py-3.5 text-left">Record</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50">
              {(logs ?? []).map((log) => {
                const profile = log.profiles as {
                  full_name: string | null;
                  email: string;
                } | null;
                return (
                  <tr key={log.id} className="hover:bg-brand-50/50">
                    <td className="whitespace-nowrap px-5 py-3.5 text-brand-600">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-brand-900">
                      {profile?.full_name ?? profile?.email ?? "System"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-lg bg-brand-100 px-2 py-1 text-xs font-semibold text-brand-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-brand-600">
                      {log.table_name}
                      {log.record_id && (
                        <span className="mt-0.5 block font-mono text-xs text-brand-400">
                          {log.record_id.slice(0, 8)}…
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

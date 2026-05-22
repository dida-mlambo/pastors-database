import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { pastorDisplayName, formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { AddPastorDrawer } from "@/components/pastors/add-pastor-drawer";
import { PastorCarousel } from "@/components/pastors/pastor-carousel";
import { QuickAddPastor } from "@/components/pastors/quick-add-pastor";
import { Users, ChevronRight, Mail, Phone } from "lucide-react";

export default async function PastorsPage() {
  const supabase = await createClient();
  const { data: pastors } = await supabase
    .from("pastors")
    .select("*")
    .order("last_name", { ascending: true });

  const list = pastors ?? [];
  const activeCount = list.filter((p) => p.is_active).length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Pastors"
        description={`${activeCount} active · ${list.length} in directory — scroll the cards or add more below`}
      >
        <div className="flex flex-wrap gap-2">
          <AddPastorDrawer />
        </div>
      </PageHeader>

      <QuickAddPastor showSeedButton={list.length < 6} />

      {list.length > 0 && (
        <p className="rounded-xl border border-sea-100 bg-sea-50/60 px-4 py-3 text-sm text-sea-700">
          <strong>Tip:</strong> Click a colorful card or a row in the table to open that pastor&apos;s
          portal — edit profile, upload documents, and add family members there.
        </p>
      )}

      {list.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No pastors yet"
          description="Click “Load default list” above for Gift Mangwana, Phillip Bhunu, and the rest — or add your own."
          action={
            <p className="text-sm text-sea-600">
              Use <strong>Load default list</strong> or <strong>Quick add</strong> above.
            </p>
          }
        />
      ) : (
        <>
          <PastorCarousel pastors={list} />

          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-sea-700">
              All pastors
            </h2>
            <div className="table-shell">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-sea-100 bg-sea-50 text-xs font-semibold uppercase tracking-wide text-sea-600">
                    <th className="px-5 py-3.5">Pastor</th>
                    <th className="hidden px-4 py-3.5 md:table-cell">Position</th>
                    <th className="hidden px-4 py-3.5 lg:table-cell">District</th>
                    <th className="hidden px-4 py-3.5 sm:table-cell">Birthday</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="w-10 px-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-sea-50">
                  {list.map((p) => {
                    const name = pastorDisplayName(p);
                    return (
                      <tr key={p.id} className="group transition hover:bg-sea-50/80">
                        <td className="px-5 py-4">
                          <Link
                            href={`/pastors/${p.id}`}
                            className="flex items-center gap-3"
                          >
                            <Avatar name={name} size="md" />
                            <div className="min-w-0">
                              <p className="font-semibold text-sea-900 group-hover:text-sea-700">
                                {name}
                              </p>
                              <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-sea-500">
                                {p.email && (
                                  <span className="flex items-center gap-1">
                                    <Mail className="h-3 w-3" />
                                    {p.email}
                                  </span>
                                )}
                                {p.phone && (
                                  <span className="flex items-center gap-1">
                                    <Phone className="h-3 w-3" />
                                    {p.phone}
                                  </span>
                                )}
                              </div>
                            </div>
                          </Link>
                        </td>
                        <td className="hidden px-4 py-4 text-sea-600 md:table-cell">
                          {p.position ?? "—"}
                        </td>
                        <td className="hidden px-4 py-4 text-sea-600 lg:table-cell">
                          {p.district ?? "—"}
                        </td>
                        <td className="hidden px-4 py-4 text-sea-600 sm:table-cell">
                          {formatDate(p.date_of_birth)}
                        </td>
                        <td className="px-4 py-4">
                          <Badge variant={p.is_active ? "success" : "muted"}>
                            {p.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          <Link
                            href={`/pastors/${p.id}`}
                            className="inline-flex rounded-lg p-1 text-sea-300 transition hover:bg-sea-100 hover:text-sea-700"
                          >
                            <ChevronRight className="h-5 w-5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <div className="flex justify-center pb-4">
        <AddPastorDrawer />
      </div>
    </div>
  );
}

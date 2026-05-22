import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { ViewerRoleBanner } from "@/components/layout/viewer-role-banner";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: profile }, { data: church }] = await Promise.all([
    supabase.from("profiles").select("full_name, role").eq("id", user.id).single(),
    supabase.from("church_settings").select("name").limit(1).single(),
  ]);

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar
        userName={profile?.full_name ?? user.email ?? "User"}
        role={profile?.role ?? "viewer"}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar churchName={church?.name ?? process.env.NEXT_PUBLIC_CHURCH_NAME} />
        {profile?.role === "viewer" && <ViewerRoleBanner />}
        <main className="dashboard-grid-bg flex-1 overflow-auto">
          <div className="mx-auto max-w-7xl animate-fade-in p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}

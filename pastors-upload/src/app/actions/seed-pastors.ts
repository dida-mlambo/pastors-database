"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { canManagePastorData } from "@/lib/auth/roles";
import { DEFAULT_PASTORS } from "@/lib/pastors/defaults";

export async function seedDefaultPastors(): Promise<{ message: string; added: number }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!canManagePastorData(profile?.role)) {
    throw new Error("You need secretary or admin access to load the default pastor list.");
  }
  let added = 0;

  for (const p of DEFAULT_PASTORS) {
    const { data: existing } = await supabase
      .from("pastors")
      .select("id")
      .ilike("first_name", p.first_name)
      .ilike("last_name", p.last_name)
      .maybeSingle();

    if (existing) continue;

    const { error } = await supabase.from("pastors").insert({
      title: p.title,
      first_name: p.first_name,
      last_name: p.last_name,
      position: "Pastor",
      is_active: true,
    });

    if (error) throw new Error(error.message);
    added++;
  }

  revalidatePath("/pastors");
  revalidatePath("/dashboard");

  if (added === 0) {
    return { message: "All default pastors are already in the directory.", added: 0 };
  }
  return {
    message: `Added ${added} pastor${added === 1 ? "" : "s"} to the directory.`,
    added,
  };
}

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { canManagePastorData } from "@/lib/auth/roles";
import {
  encryptPassportNumber,
  passportLast4,
} from "@/lib/crypto/passport";
import { z } from "zod";

async function requirePastorManager() {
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
    throw new Error(
      "You need secretary, admin, or super admin access to change pastor records."
    );
  }

  return { supabase, user };
}

const pastorSchema = z.object({
  title: z.string().optional(),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  preferred_name: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  date_of_birth: z.string().optional(),
  wedding_anniversary: z.string().optional(),
  ordination_date: z.string().optional(),
  district: z.string().optional(),
  position: z.string().optional(),
  notes: z.string().optional(),
});

export async function createPastor(formData: FormData) {
  const { supabase, user } = await requirePastorManager();
  const parsed = pastorSchema.parse({
    title: formData.get("title") || undefined,
    first_name: formData.get("first_name"),
    last_name: formData.get("last_name"),
    preferred_name: formData.get("preferred_name") || undefined,
    email: formData.get("email") || undefined,
    phone: formData.get("phone") || undefined,
    date_of_birth: formData.get("date_of_birth") || undefined,
    wedding_anniversary: formData.get("wedding_anniversary") || undefined,
    ordination_date: formData.get("ordination_date") || undefined,
    district: formData.get("district") || undefined,
    position: formData.get("position") || undefined,
    notes: formData.get("notes") || undefined,
  });

  const { error } = await supabase.from("pastors").insert({
    ...parsed,
    email: parsed.email || null,
    created_by: user.id,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/pastors");
  revalidatePath("/dashboard");
}

export async function updatePastor(formData: FormData) {
  const { supabase } = await requirePastorManager();
  const id = String(formData.get("id"));
  if (!id) throw new Error("Missing pastor id");

  const parsed = pastorSchema.parse({
    title: formData.get("title") || undefined,
    first_name: formData.get("first_name"),
    last_name: formData.get("last_name"),
    preferred_name: formData.get("preferred_name") || undefined,
    email: formData.get("email") || undefined,
    phone: formData.get("phone") || undefined,
    date_of_birth: formData.get("date_of_birth") || undefined,
    wedding_anniversary: formData.get("wedding_anniversary") || undefined,
    ordination_date: formData.get("ordination_date") || undefined,
    district: formData.get("district") || undefined,
    position: formData.get("position") || undefined,
    notes: formData.get("notes") || undefined,
  });

  const { error } = await supabase
    .from("pastors")
    .update({
      ...parsed,
      email: parsed.email || null,
      is_active: formData.get("is_active") === "on",
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/pastors");
  revalidatePath(`/pastors/${id}`);
  revalidatePath("/dashboard");
}

export async function createFamilyMember(formData: FormData) {
  const { supabase } = await requirePastorManager();
  const { error } = await supabase.from("family_members").insert({
    pastor_id: String(formData.get("pastor_id")),
    first_name: String(formData.get("first_name")),
    last_name: String(formData.get("last_name")),
    relationship: String(formData.get("relationship")),
    date_of_birth: (formData.get("date_of_birth") as string) || null,
    email: (formData.get("email") as string) || null,
    phone: (formData.get("phone") as string) || null,
    is_dependent: formData.get("is_dependent") === "on",
    notes: (formData.get("notes") as string) || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/pastors/${formData.get("pastor_id")}`);
}

export async function createPassport(formData: FormData) {
  const { supabase } = await requirePastorManager();
  const plain = String(formData.get("passport_number"));
  const ownerType = String(formData.get("owner_type")) as "pastor" | "family_member";

  const pastorId = String(formData.get("pastor_id"));

  const { error } = await supabase.from("passports").insert({
    owner_type: ownerType,
    pastor_id: pastorId,
    family_member_id:
      ownerType === "family_member" ? String(formData.get("family_member_id")) : null,
    country_code: String(formData.get("country_code")).toUpperCase().slice(0, 2),
    passport_number_encrypted: encryptPassportNumber(plain),
    passport_number_last4: passportLast4(plain),
    issue_date: (formData.get("issue_date") as string) || null,
    expiry_date: String(formData.get("expiry_date")),
    issuing_authority: (formData.get("issuing_authority") as string) || null,
    nationality: (formData.get("nationality") as string) || null,
    visa_type: (formData.get("visa_type") as string) || null,
    visa_expiry_date: (formData.get("visa_expiry_date") as string) || null,
    notes: (formData.get("notes") as string) || null,
  });

  if (error) throw new Error(error.message);
  revalidatePath(`/pastors/${pastorId}`);
  revalidatePath("/dashboard");
}

export async function createTravelPlan(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("travel_plans").insert({
    pastor_id: String(formData.get("pastor_id")),
    destination: String(formData.get("destination")),
    purpose: (formData.get("purpose") as string) || null,
    departure_date: String(formData.get("departure_date")),
    return_date: (formData.get("return_date") as string) || null,
    status: "planned",
    needs_visa: formData.get("needs_visa") === "on",
    accommodation_notes: (formData.get("accommodation_notes") as string) || null,
    emergency_contact: (formData.get("emergency_contact") as string) || null,
    notes: (formData.get("notes") as string) || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/travel");
}

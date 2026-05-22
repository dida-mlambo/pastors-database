"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_BYTES,
  STORAGE_BUCKET,
  type IdentityDocumentType,
} from "@/lib/documents/constants";

async function requireDocumentManager() {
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

  const allowed = ["super_admin", "admin", "secretary"];
  if (!profile?.role || !allowed.includes(profile.role)) {
    throw new Error("You do not have permission to manage documents");
  }

  return { supabase, user };
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

function buildStoragePath(
  pastorId: string,
  ownerType: "pastor" | "family_member",
  ownerId: string,
  documentType: IdentityDocumentType,
  fileName: string
): string {
  const safe = sanitizeFileName(fileName);
  return `${pastorId}/${ownerType}/${ownerId}/${documentType}/${Date.now()}-${safe}`;
}

export async function uploadIdentityDocument(formData: FormData) {
  const { supabase, user } = await requireDocumentManager();

  const pastorId = String(formData.get("pastor_id"));
  const ownerType = String(formData.get("owner_type")) as "pastor" | "family_member";
  const ownerId = String(formData.get("owner_id"));
  const documentType = String(formData.get("document_type")) as IdentityDocumentType;
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Please choose a file to upload");
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new Error("File must be 10 MB or smaller");
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type as (typeof ALLOWED_MIME_TYPES)[number])) {
    throw new Error("Allowed formats: PDF, JPEG, PNG, or WebP");
  }

  const familyMemberId = ownerType === "family_member" ? ownerId : null;

  if (ownerType === "pastor" && ownerId !== pastorId) {
    throw new Error("Invalid pastor reference");
  }

  const storagePath = buildStoragePath(
    pastorId,
    ownerType,
    ownerId,
    documentType,
    file.name
  );

  const buffer = Buffer.from(await file.arrayBuffer());

  let existingQuery = supabase
    .from("identity_documents")
    .select("id, storage_path")
    .eq("owner_type", ownerType)
    .eq("pastor_id", pastorId)
    .eq("document_type", documentType);

  if (ownerType === "family_member") {
    existingQuery = existingQuery.eq("family_member_id", ownerId);
  } else {
    existingQuery = existingQuery.is("family_member_id", null);
  }

  const { data: existing } = await existingQuery.maybeSingle();

  if (existing) {
    await supabase.storage.from(STORAGE_BUCKET).remove([existing.storage_path]);
    await supabase.from("identity_documents").delete().eq("id", existing.id);
  }

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) throw new Error(uploadError.message);

  const { error: dbError } = await supabase.from("identity_documents").insert({
    owner_type: ownerType,
    pastor_id: pastorId,
    family_member_id: familyMemberId,
    document_type: documentType,
    storage_path: storagePath,
    file_name: file.name,
    mime_type: file.type,
    file_size: file.size,
    uploaded_by: user.id,
  });

  if (dbError) {
    await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    throw new Error(dbError.message);
  }

  revalidatePath(`/pastors/${pastorId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteIdentityDocument(documentId: string, pastorId: string) {
  const { supabase } = await requireDocumentManager();

  const { data: doc } = await supabase
    .from("identity_documents")
    .select("storage_path")
    .eq("id", documentId)
    .single();

  if (!doc) throw new Error("Document not found");

  await supabase.storage.from(STORAGE_BUCKET).remove([doc.storage_path]);
  const { error } = await supabase.from("identity_documents").delete().eq("id", documentId);

  if (error) throw new Error(error.message);

  revalidatePath(`/pastors/${pastorId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function getIdentityDocumentUrl(documentId: string) {
  const { supabase } = await requireDocumentManager();

  const { data: doc } = await supabase
    .from("identity_documents")
    .select("storage_path, file_name, mime_type")
    .eq("id", documentId)
    .single();

  if (!doc) throw new Error("Document not found");

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(doc.storage_path, 60 * 30);

  if (error || !data?.signedUrl) throw new Error(error?.message ?? "Could not open file");

  return {
    url: data.signedUrl,
    fileName: doc.file_name,
    mimeType: doc.mime_type,
  };
}

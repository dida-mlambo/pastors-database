import type { LucideIcon } from "lucide-react";
import { BookOpen, CreditCard, FileBadge } from "lucide-react";

export type IdentityDocumentType =
  | "passport_copy"
  | "id_copy"
  | "birth_certificate";

export const DOCUMENT_TYPES: IdentityDocumentType[] = [
  "passport_copy",
  "id_copy",
  "birth_certificate",
];

export const DOCUMENT_LABELS: Record<IdentityDocumentType, string> = {
  passport_copy: "Passport copy",
  id_copy: "ID copy",
  birth_certificate: "Birth certificate",
};

export const DOCUMENT_DESCRIPTIONS: Record<IdentityDocumentType, string> = {
  passport_copy: "Scan or photo of passport bio page",
  id_copy: "National ID, driver license, or government ID",
  birth_certificate: "Birth certificate or certified copy",
};

export const DOCUMENT_ICONS: Record<IdentityDocumentType, LucideIcon> = {
  passport_copy: BookOpen,
  id_copy: CreditCard,
  birth_certificate: FileBadge,
};

export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const STORAGE_BUCKET = "identity-documents";

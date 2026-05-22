"use client";

import { useRef, useState, useTransition } from "react";
import {
  uploadIdentityDocument,
  deleteIdentityDocument,
  getIdentityDocumentUrl,
} from "@/app/actions/documents";
import {
  DOCUMENT_TYPES,
  DOCUMENT_LABELS,
  DOCUMENT_DESCRIPTIONS,
  DOCUMENT_ICONS,
  type IdentityDocumentType,
} from "@/lib/documents/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  Eye,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileText,
} from "lucide-react";

export type IdentityDocumentRow = {
  id: string;
  document_type: IdentityDocumentType;
  file_name: string;
  mime_type: string;
  file_size: number;
  created_at: string;
};

export function PersonDocuments({
  pastorId,
  ownerType,
  ownerId,
  personName,
  documents,
  canManage,
}: {
  pastorId: string;
  ownerType: "pastor" | "family_member";
  ownerId: string;
  personName: string;
  documents: IdentityDocumentRow[];
  canManage: boolean;
}) {
  const docMap = new Map(documents.map((d) => [d.document_type, d]));
  const uploaded = DOCUMENT_TYPES.filter((t) => docMap.has(t)).length;

  return (
    <div className="rounded-2xl border border-brand-100 bg-white shadow-card">
      <div className="flex items-center justify-between border-b border-brand-100 px-5 py-4">
        <div>
          <h3 className="font-semibold text-brand-900">{personName}</h3>
          <p className="text-xs text-brand-500">Identity document copies</p>
        </div>
        <Badge variant={uploaded === 3 ? "success" : uploaded > 0 ? "warning" : "muted"}>
          {uploaded}/3 on file
        </Badge>
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-3">
        {DOCUMENT_TYPES.map((type) => (
          <DocumentSlot
            key={type}
            type={type}
            document={docMap.get(type)}
            pastorId={pastorId}
            ownerType={ownerType}
            ownerId={ownerId}
            canManage={canManage}
          />
        ))}
      </div>
    </div>
  );
}

function DocumentSlot({
  type,
  document,
  pastorId,
  ownerType,
  ownerId,
  canManage,
}: {
  type: IdentityDocumentType;
  document?: IdentityDocumentRow;
  pastorId: string;
  ownerType: "pastor" | "family_member";
  ownerId: string;
  canManage: boolean;
}) {
  const Icon = DOCUMENT_ICONS[type];
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const fd = new FormData();
    fd.set("pastor_id", pastorId);
    fd.set("owner_type", ownerType);
    fd.set("owner_id", ownerId);
    fd.set("document_type", type);
    fd.set("file", file);
    startTransition(async () => {
      try {
        await uploadIdentityDocument(fd);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        if (inputRef.current) inputRef.current.value = "";
      }
    });
  }

  function onView() {
    if (!document) return;
    setOpening(true);
    startTransition(async () => {
      try {
        const { url } = await getIdentityDocumentUrl(document.id);
        window.open(url, "_blank", "noopener,noreferrer");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not open file");
      } finally {
        setOpening(false);
      }
    });
  }

  function onDelete() {
    if (!document || !confirm(`Remove ${DOCUMENT_LABELS[type]} for this person?`)) return;
    setError(null);
    startTransition(async () => {
      try {
        await deleteIdentityDocument(document.id, pastorId);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Delete failed");
      }
    });
  }

  const hasFile = !!document;

  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border p-4 transition",
        hasFile ? "border-emerald-200 bg-emerald-50/40" : "border-dashed border-brand-200 bg-brand-50/30"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white shadow-sm ring-1 ring-brand-100">
          <Icon className="h-4 w-4 text-brand-600" />
        </div>
        {hasFile ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
        ) : (
          <AlertCircle className="h-5 w-5 text-brand-300" />
        )}
      </div>
      <p className="mt-3 text-sm font-semibold text-brand-900">{DOCUMENT_LABELS[type]}</p>
      <p className="mt-0.5 line-clamp-2 text-xs text-brand-500">{DOCUMENT_DESCRIPTIONS[type]}</p>

      {hasFile && document && (
        <p className="mt-2 flex items-center gap-1 truncate text-xs text-brand-600">
          <FileText className="h-3 w-3 shrink-0" />
          <span className="truncate" title={document.file_name}>
            {document.file_name}
          </span>
        </p>
      )}

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        {canManage && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={onFileChange}
            />
            <button
              type="button"
              disabled={pending}
              onClick={() => inputRef.current?.click()}
              className="btn-secondary flex-1 px-2 py-2 text-xs"
            >
              {pending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {hasFile ? "Replace" : "Upload"}
            </button>
          </>
        )}
        {hasFile && (
          <>
            <button
              type="button"
              disabled={opening || pending}
              onClick={onView}
              className="btn-ghost px-2 py-2 text-xs ring-1 ring-brand-100"
              title="View"
            >
              {opening ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </button>
            {canManage && (
              <button
                type="button"
                disabled={pending}
                onClick={onDelete}
                className="rounded-xl p-2 text-red-500 transition hover:bg-red-50"
                title="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </>
        )}
      </div>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  pastorDisplayName,
  formatDate,
  daysUntil,
  getUrgency,
  urgencyStyles,
  formatDaysLabel,
  cn,
} from "@/lib/utils";
import { maskPassport } from "@/lib/crypto/passport";
import { createFamilyMember, createPassport } from "@/app/actions/pastors";
import { canManagePastorData } from "@/lib/auth/roles";
import { EditPastorPanel } from "@/components/pastors/edit-pastor-panel";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { PersonDocuments } from "@/components/documents/person-documents";
import type { IdentityDocumentType } from "@/lib/documents/constants";
import {
  ArrowLeft,
  Mail,
  Phone,
  Cake,
  Heart,
  Users,
  FileText,
  FolderOpen,
} from "lucide-react";

export default async function PastorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user!.id)
    .single();

  const canManage = canManagePastorData(profile?.role);

  const { data: pastor } = await supabase.from("pastors").select("*").eq("id", id).single();
  if (!pastor) notFound();

  const { data: family } = await supabase
    .from("family_members")
    .select("*")
    .eq("pastor_id", id)
    .order("last_name");

  const familyIds = (family ?? []).map((f) => f.id);

  let passportQuery = supabase.from("passports").select("*");
  if (familyIds.length > 0) {
    passportQuery = passportQuery.or(
      `pastor_id.eq.${id},family_member_id.in.(${familyIds.join(",")})`
    );
  } else {
    passportQuery = passportQuery.eq("pastor_id", id);
  }
  const { data: passportList } = await passportQuery;

  const { data: allDocuments } = await supabase
    .from("identity_documents")
    .select("id, document_type, file_name, mime_type, file_size, created_at, owner_type, family_member_id")
    .eq("pastor_id", id);

  const pastorDocuments = (allDocuments ?? [])
    .filter((d) => d.owner_type === "pastor")
    .map((d) => ({
      id: d.id,
      document_type: d.document_type as IdentityDocumentType,
      file_name: d.file_name,
      mime_type: d.mime_type,
      file_size: d.file_size,
      created_at: d.created_at,
    }));

  const name = pastorDisplayName(pastor);

  return (
    <div className="space-y-8">
      <Link
        href="/pastors"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-500 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" />
        All pastors
      </Link>

      <div className="card overflow-hidden p-0">
        <div className="bg-sea-gradient px-6 py-8 text-white">
          <div className="flex flex-wrap items-center gap-5">
            <Avatar name={name} size="lg" className="h-16 w-16 text-lg ring-4 ring-white/20" />
            <div>
              <h1 className="text-2xl font-bold">{name}</h1>
              <p className="mt-1 text-brand-200">
                {[pastor.position, pastor.district].filter(Boolean).join(" · ") ||
                  "No position set"}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={pastor.is_active ? "success" : "muted"}>
                  {pastor.is_active ? "Active" : "Inactive"}
                </Badge>
                {(family ?? []).length > 0 && (
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium">
                    {(family ?? []).length} family member{(family ?? []).length !== 1 && "s"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-px bg-brand-100 sm:grid-cols-2 lg:grid-cols-4">
          <InfoChip icon={Mail} label="Email" value={pastor.email} />
          <InfoChip icon={Phone} label="Phone" value={pastor.phone} />
          <InfoChip icon={Cake} label="Birthday" value={formatDate(pastor.date_of_birth)} />
          <InfoChip icon={Heart} label="Anniversary" value={formatDate(pastor.wedding_anniversary)} />
        </div>
      </div>

      {canManage ? (
        <EditPastorPanel pastor={pastor} />
      ) : (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-4 text-sm text-amber-950">
          You are signed in as <strong>viewer</strong>. Open a pastor profile is view-only until an
          admin upgrades your account (see the banner at the top).
        </div>
      )}

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-5 w-5 text-brand-600" />
          <h2 className="text-lg font-bold text-brand-950">Identity document copies</h2>
        </div>
        <p className="text-sm text-brand-500">
          {canManage
            ? "Upload passport, ID, and birth certificate scans for the pastor and each family member (PDF or image, max 10 MB)."
            : "Document uploads require secretary or admin access."}
        </p>
        {canManage ? (
          <>
            <PersonDocuments
              pastorId={id}
              ownerType="pastor"
              ownerId={id}
              personName={name}
              documents={pastorDocuments}
              canManage
            />
            {(family ?? []).map((fm) => {
              const fmName = `${fm.first_name} ${fm.last_name}`;
              const fmDocs = (allDocuments ?? [])
                .filter((d) => d.family_member_id === fm.id)
                .map((d) => ({
                  id: d.id,
                  document_type: d.document_type as IdentityDocumentType,
                  file_name: d.file_name,
                  mime_type: d.mime_type,
                  file_size: d.file_size,
                  created_at: d.created_at,
                }));
              return (
                <PersonDocuments
                  key={fm.id}
                  pastorId={id}
                  ownerType="family_member"
                  ownerId={fm.id}
                  personName={fmName}
                  documents={fmDocs}
                  canManage
                />
              );
            })}
          </>
        ) : (
          <p className="rounded-xl border border-brand-100 bg-brand-50/50 px-4 py-3 text-sm text-brand-600">
            No document access on a viewer account.
          </p>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <div className="card-header !-mx-6 !-mt-6">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-brand-600" />
              <h2 className="font-semibold text-brand-900">Passport records</h2>
            </div>
          </div>
          <p className="mb-4 text-xs text-brand-500">
            Encrypted passport numbers for expiry reminders — separate from scanned copies above.
          </p>
          <ul className="space-y-2">
            {(passportList ?? []).map((pp) => {
              const days = daysUntil(pp.expiry_date);
              const styles = urgencyStyles(getUrgency(days));
              return (
                <li
                  key={pp.id}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-4 py-3 text-sm",
                    styles.row
                  )}
                >
                  <span>
                    <span className="font-semibold text-brand-900">{pp.country_code}</span>
                    <span className="ml-2 text-brand-500">
                      {maskPassport(pp.passport_number_last4)}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-semibold ring-1",
                      styles.badge
                    )}
                  >
                    {formatDate(pp.expiry_date)} · {formatDaysLabel(days)}
                  </span>
                </li>
              );
            })}
            {(passportList ?? []).length === 0 && (
              <p className="py-4 text-center text-sm text-brand-500">No passport records yet.</p>
            )}
          </ul>
          {canManage && (
            <details className="mt-4 rounded-xl border border-brand-100 bg-brand-50/50 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-brand-700">
                + Add passport record
              </summary>
              <PassportForm pastorId={id} ownerType="pastor" />
            </details>
          )}
        </section>

        <section className="card">
          <div className="card-header !-mx-6 !-mt-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-brand-600" />
              <h2 className="font-semibold text-brand-900">Family</h2>
            </div>
          </div>
          <ul className="space-y-2">
            {(family ?? []).map((fm) => (
              <li
                key={fm.id}
                className="flex items-center justify-between rounded-xl border border-brand-100 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-brand-900">
                    {fm.first_name} {fm.last_name}
                  </p>
                  <p className="text-xs capitalize text-brand-500">{fm.relationship}</p>
                </div>
                <p className="text-sm text-brand-500">{formatDate(fm.date_of_birth)}</p>
              </li>
            ))}
            {(family ?? []).length === 0 && (
              <p className="py-4 text-center text-sm text-brand-500">No family members yet.</p>
            )}
          </ul>
          {canManage && (
            <>
              <details className="mt-4 rounded-xl border border-dashed border-brand-200 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-brand-700">
                  + Add family member
                </summary>
                <form action={createFamilyMember} className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input type="hidden" name="pastor_id" value={id} />
                  <input name="first_name" placeholder="First name" required className="input" />
                  <input name="last_name" placeholder="Last name" required className="input" />
                  <select name="relationship" className="input" defaultValue="spouse">
                    {["spouse", "child", "parent", "sibling", "dependent", "other"].map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <input name="date_of_birth" type="date" className="input" />
                  <label className="flex items-center gap-2 text-sm sm:col-span-2">
                    <input type="checkbox" name="is_dependent" />
                    Dependent
                  </label>
                  <button type="submit" className="btn-primary sm:col-span-2">
                    Add member
                  </button>
                </form>
              </details>
              {(family ?? []).map((fm) => (
                <details key={fm.id} className="mt-2 rounded-xl border border-brand-100 p-3">
                  <summary className="cursor-pointer text-xs font-medium text-brand-600">
                    Passport record for {fm.first_name}
                  </summary>
                  <PassportForm pastorId={id} ownerType="family_member" familyMemberId={fm.id} />
                </details>
              ))}
            </>
          )}
        </section>
      </div>

      <section className="card">
        <h2 className="font-semibold text-brand-900">Notes</h2>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-brand-600">
          {pastor.notes?.trim() ? pastor.notes : "No notes yet — use Edit profile to add ministry or travel notes."}
        </p>
      </section>
    </div>
  );
}

function InfoChip({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string | null;
}) {
  return (
    <div className="flex items-center gap-3 bg-white px-5 py-4">
      <Icon className="h-4 w-4 shrink-0 text-brand-400" />
      <div className="min-w-0">
        <p className="text-xs font-medium text-brand-400">{label}</p>
        <p className="truncate text-sm font-medium text-brand-900">{value ?? "—"}</p>
      </div>
    </div>
  );
}

function PassportForm({
  pastorId,
  ownerType,
  familyMemberId,
}: {
  pastorId: string;
  ownerType: "pastor" | "family_member";
  familyMemberId?: string;
}) {
  return (
    <form action={createPassport} className="mt-3 grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="pastor_id" value={pastorId} />
      <input type="hidden" name="owner_type" value={ownerType} />
      {familyMemberId && (
        <input type="hidden" name="family_member_id" value={familyMemberId} />
      )}
      <input name="passport_number" placeholder="Passport number" required className="input" />
      <input name="country_code" placeholder="US" maxLength={2} required className="input" />
      <input name="issue_date" type="date" className="input" />
      <input name="expiry_date" type="date" required className="input" />
      <button type="submit" className="btn-primary sm:col-span-2">
        Save passport
      </button>
    </form>
  );
}

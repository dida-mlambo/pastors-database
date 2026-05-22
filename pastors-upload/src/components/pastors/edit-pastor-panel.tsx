"use client";

import { useState } from "react";
import { Pencil, X, Check } from "lucide-react";
import { updatePastor } from "@/app/actions/pastors";
import { toDateInputValue } from "@/lib/utils";
import type { Pastor } from "@/types/database";

export function EditPastorPanel({ pastor }: { pastor: Pastor }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-sea-900">Edit pastor profile</h2>
          <p className="mt-1 text-sm text-sea-600">
            Update contact details, district, position, and notes for this portal.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            setError(null);
          }}
          className="btn-secondary"
        >
          {open ? (
            <>
              <X className="h-4 w-4" />
              Close
            </>
          ) : (
            <>
              <Pencil className="h-4 w-4" />
              Edit profile
            </>
          )}
        </button>
      </div>

      {open && (
        <form
          action={async (fd) => {
            setError(null);
            try {
              await updatePastor(fd);
              setOpen(false);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Could not save changes");
            }
          }}
          className="mt-6 grid gap-4 border-t border-sea-100 pt-6 sm:grid-cols-2"
        >
          <input type="hidden" name="id" value={pastor.id} />
          <Field label="Title" name="title" defaultValue={pastor.title ?? ""} placeholder="Rev." />
          <div />
          <Field label="First name *" name="first_name" defaultValue={pastor.first_name} required />
          <Field label="Last name *" name="last_name" defaultValue={pastor.last_name} required />
          <Field
            label="Preferred name"
            name="preferred_name"
            defaultValue={pastor.preferred_name ?? ""}
            className="sm:col-span-2"
          />
          <Field label="Email" name="email" type="email" defaultValue={pastor.email ?? ""} />
          <Field label="Phone" name="phone" defaultValue={pastor.phone ?? ""} />
          <Field
            label="Date of birth"
            name="date_of_birth"
            type="date"
            defaultValue={toDateInputValue(pastor.date_of_birth)}
          />
          <Field
            label="Wedding anniversary"
            name="wedding_anniversary"
            type="date"
            defaultValue={toDateInputValue(pastor.wedding_anniversary)}
          />
          <Field
            label="Ordination date"
            name="ordination_date"
            type="date"
            defaultValue={toDateInputValue(pastor.ordination_date)}
          />
          <Field label="District" name="district" defaultValue={pastor.district ?? ""} />
          <Field label="Position" name="position" defaultValue={pastor.position ?? ""} className="sm:col-span-2" />
          <div className="sm:col-span-2">
            <label className="label" htmlFor="notes">
              Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              className="input min-h-[88px]"
              defaultValue={pastor.notes ?? ""}
            />
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" name="is_active" defaultChecked={pastor.is_active} />
            Active in directory
          </label>
          {error && (
            <p className="text-sm text-red-600 sm:col-span-2" role="alert">
              {error}
            </p>
          )}
          <div className="flex gap-3 sm:col-span-2">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              <Check className="h-4 w-4" />
              Save changes
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
  defaultValue,
  className,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="label" htmlFor={`edit-${name}`}>
        {label}
      </label>
      <input
        id={`edit-${name}`}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue}
        className="input"
      />
    </div>
  );
}

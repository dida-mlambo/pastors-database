"use client";

import { useState } from "react";
import { UserPlus, X } from "lucide-react";
import { createPastor } from "@/app/actions/pastors";

export function AddPastorDrawer() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-primary">
        <UserPlus className="h-4 w-4" />
        Add pastor
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            className="absolute inset-0 bg-sea-950/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="Close"
          />
          <div className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between border-b border-sea-100 bg-sea-50 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-sea-950">Add pastor (full profile)</h2>
                <p className="text-sm text-sea-600">Email, district, dates, and more</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl p-2 text-sea-400 hover:bg-sea-50 hover:text-sea-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              action={async (fd) => {
                await createPastor(fd);
                setOpen(false);
              }}
              className="flex-1 overflow-y-auto p-6"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Title" name="title" placeholder="Rev. Dr." />
                <div />
                <Field label="First name *" name="first_name" required />
                <Field label="Last name *" name="last_name" required />
                <Field label="Preferred name" name="preferred_name" className="sm:col-span-2" />
                <Field label="Email" name="email" type="email" />
                <Field label="Phone" name="phone" />
                <Field label="Date of birth" name="date_of_birth" type="date" />
                <Field label="Wedding anniversary" name="wedding_anniversary" type="date" />
                <Field label="Ordination date" name="ordination_date" type="date" />
                <Field label="District" name="district" />
                <Field label="Position" name="position" className="sm:col-span-2" />
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="notes">
                    Notes
                  </label>
                  <textarea id="notes" name="notes" className="input min-h-[88px]" />
                </div>
              </div>
              <div className="mt-6 flex gap-3 border-t border-sea-100 pt-6">
                <button type="button" onClick={() => setOpen(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Save pastor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
  className,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="label" htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="input"
      />
    </div>
  );
}

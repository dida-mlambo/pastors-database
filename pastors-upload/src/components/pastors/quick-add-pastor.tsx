"use client";

import { useState, useTransition } from "react";
import { UserPlus, Sparkles } from "lucide-react";
import { createPastor } from "@/app/actions/pastors";
import { seedDefaultPastors } from "@/app/actions/seed-pastors";

export function QuickAddPastor({ showSeedButton }: { showSeedButton?: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleQuickAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const form = e.currentTarget;
    startTransition(async () => {
      try {
        await createPastor(new FormData(form));
        setSuccess("Pastor added!");
        form.reset();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not add pastor");
      }
    });
  }

  function handleSeed() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await seedDefaultPastors();
        setSuccess(result.message);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Seed failed");
      }
    });
  }

  return (
    <div className="card border-2 border-sea-100 bg-gradient-to-r from-sea-50 to-white">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="flex items-center gap-2 font-semibold text-sea-900">
            <UserPlus className="h-5 w-5 text-sea-600" />
            Quick add pastor
          </h3>
          <p className="mt-1 text-sm text-sea-600">
            Enter first and last name — add more details on their profile later.
          </p>
        </div>
        {showSeedButton && (
          <button
            type="button"
            disabled={pending}
            onClick={handleSeed}
            className="btn-secondary shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            Load default list
          </button>
        )}
      </div>

      <form id="quick-add-pastor" onSubmit={handleQuickAdd} className="mt-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[120px] flex-1">
          <label className="label" htmlFor="qa_first">
            First name
          </label>
          <input id="qa_first" name="first_name" required className="input" placeholder="Gift" />
        </div>
        <div className="min-w-[120px] flex-1">
          <label className="label" htmlFor="qa_last">
            Last name
          </label>
          <input id="qa_last" name="last_name" required className="input" placeholder="Mangwana" />
        </div>
        <input type="hidden" name="title" value="Rev." />
        <input type="hidden" name="position" value="Pastor" />
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Saving…" : "Add pastor"}
        </button>
      </form>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      {success && <p className="mt-3 text-sm font-medium text-sea-700">{success}</p>}
    </div>
  );
}

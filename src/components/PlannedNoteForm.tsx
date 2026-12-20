"use client";

import { useState, useTransition } from "react";
import { updatePlannedNoteAction } from "@/actions/attendance";

interface CentreOption {
  id: number;
  name: string;
}

interface PlannedNoteFormProps {
  centres: CentreOption[];
  defaultNote: string;
}

export function PlannedNoteForm({ centres, defaultNote }: PlannedNoteFormProps) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await updatePlannedNoteAction(formData);
      setStatus(result);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <select
        name="centreId"
        aria-label="Select centre"
        defaultValue={centres[0]?.id ?? ""}
        disabled={centres.length === 0 || isPending}
        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed"
      >
        {centres.length === 0 ? (
          <option value="">No centres</option>
        ) : (
          centres.map((centre) => (
            <option key={centre.id} value={centre.id}>
              {centre.name}
            </option>
          ))
        )}
      </select>

      <textarea
        name="plannedNote"
        rows={3}
        defaultValue={defaultNote}
        disabled={isPending}
        placeholder="Example: gsk kowdiar around 6"
        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-y disabled:opacity-60"
      />

      <div className="flex items-center justify-between gap-3">
        {status ? (
          <p
            role="status"
            className={`text-xs font-medium px-3 py-1.5 rounded-lg ${
              status.ok
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {status.message}
          </p>
        ) : (
          <span />
        )}

        <button
          type="submit"
          disabled={isPending}
          className="bg-[#0B2142] hover:bg-[#143366] disabled:opacity-50 text-white font-medium py-2 px-4 rounded-lg text-sm transition"
        >
          {isPending ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}

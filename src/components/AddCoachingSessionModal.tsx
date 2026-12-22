"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { createCoachingSessionAction } from "@/actions/coaching";

interface Option {
  id: number;
  name: string;
}

export function AddCoachingSessionModal({
  students,
  centres,
  defaultDate,
}: {
  students: Option[];
  centres: Option[];
  defaultDate: string;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      await createCoachingSessionAction(formData);
      setOpen(false);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 bg-[#0B2142] hover:bg-[#143366] text-white text-xs font-medium px-4 py-2.5 rounded-lg transition"
      >
        <Plus className="w-4 h-4" />
        Add New Session
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-session-title"
        >
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-md w-full p-6">
            <h3 id="add-session-title" className="text-base font-bold text-slate-800 mb-4">
              Add New Session
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="session-date" className="block text-xs font-medium text-slate-600 mb-1">
                  Date
                </label>
                <input
                  id="session-date"
                  name="date"
                  type="date"
                  defaultValue={defaultDate}
                  required
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
                />
              </div>

              <div>
                <label htmlFor="session-student" className="block text-xs font-medium text-slate-600 mb-1">
                  User
                </label>
                <select
                  id="session-student"
                  name="studentId"
                  required
                  defaultValue={students[0]?.id ?? ""}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
                >
                  {students.length === 0 ? (
                    <option value="">No assigned students</option>
                  ) : (
                    students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="session-centre" className="block text-xs font-medium text-slate-600 mb-1">
                  Centre
                </label>
                <select
                  id="session-centre"
                  name="centreId"
                  required
                  defaultValue={centres[0]?.id ?? ""}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
                >
                  {centres.length === 0 ? (
                    <option value="">No centres</option>
                  ) : (
                    centres.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="session-status" className="block text-xs font-medium text-slate-600 mb-1">
                  Status
                </label>
                <input
                  id="session-status"
                  type="text"
                  value="Pending Approval"
                  disabled
                  className="w-full bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-500 cursor-not-allowed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  disabled={isPending}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 rounded-lg border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending || students.length === 0 || centres.length === 0}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#0B2142] hover:bg-[#143366] disabled:opacity-50 rounded-lg transition"
                >
                  {isPending ? "Submitting..." : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

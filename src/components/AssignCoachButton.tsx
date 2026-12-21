"use client";

import { useState, useTransition } from "react";
import { UserPlus } from "lucide-react";
import { assignCoachAction } from "@/actions/users";

interface CoachOption {
  id: number;
  fullName: string;
}

interface AssignCoachButtonProps {
  userId: number;
  currentCoachId: number | null;
  coaches: CoachOption[];
}

export function AssignCoachButton({
  userId,
  currentCoachId,
  coaches,
}: AssignCoachButtonProps) {
  const [open, setOpen] = useState(false);
  const [selectedCoachId, setSelectedCoachId] = useState<string>(
    currentCoachId ? String(currentCoachId) : ""
  );
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    const formData = new FormData();
    formData.set("userId", String(userId));
    formData.set("coachId", selectedCoachId);

    startTransition(async () => {
      await assignCoachAction(formData);
      setOpen(false);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Assign to coach"
        aria-label="Assign to coach"
        className="inline-flex items-center justify-center bg-emerald-50 hover:bg-emerald-100 text-emerald-700 p-1.5 rounded-lg transition mr-2 align-middle"
      >
        <UserPlus className="w-4 h-4" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 text-left whitespace-normal"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`assign-coach-title-${userId}`}
        >
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-sm w-full p-6 space-y-4">
            <h3
              id={`assign-coach-title-${userId}`}
              className="text-base font-bold text-slate-800"
            >
              Assign this user to a coach
            </h3>

            {coaches.length === 0 ? (
              <p className="text-xs text-slate-500">
                No users with role COACH found.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {coaches.map((coach) => (
                  <label
                    key={coach.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                      selectedCoachId === String(coach.id)
                        ? "border-emerald-500 bg-emerald-50/60"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`coach-${userId}`}
                      value={coach.id}
                      checked={selectedCoachId === String(coach.id)}
                      onChange={(e) => setSelectedCoachId(e.target.value)}
                      className="accent-emerald-600"
                    />
                    <span className="text-sm font-medium text-slate-800">
                      {coach.fullName}
                    </span>
                  </label>
                ))}
              </div>
            )}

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
                type="button"
                onClick={handleSave}
                disabled={isPending || coaches.length === 0}
                className="px-4 py-2 text-sm font-medium text-white bg-[#0B2142] hover:bg-[#143366] disabled:opacity-50 rounded-lg transition"
              >
                {isPending ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

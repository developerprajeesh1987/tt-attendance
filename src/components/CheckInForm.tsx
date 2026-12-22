"use client";

import { useState, useTransition } from "react";
import { checkInAction } from "@/actions/attendance";

interface Option {
  id: number;
  name: string;
}

interface CheckInFormProps {
  centres: Option[];
  plans: Option[];
  disabled: boolean;
  needsMonthlyPlan: boolean;
}

export function CheckInForm({
  centres,
  plans,
  disabled,
  needsMonthlyPlan,
}: CheckInFormProps) {
  const [centreId, setCentreId] = useState<string>(
    centres[0]?.id ? String(centres[0].id) : ""
  );
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    plans[0]?.id ? String(plans[0].id) : ""
  );
  const [isPending, startTransition] = useTransition();

  function submitCheckIn(planId?: string) {
    const formData = new FormData();
    formData.set("centreId", centreId);
    if (planId) {
      formData.set("planId", planId);
    }

    startTransition(async () => {
      await checkInAction(formData);
      setShowPlanModal(false);
    });
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (disabled || isPending) return;

    if (needsMonthlyPlan) {
      setShowPlanModal(true);
      return;
    }

    submitCheckIn();
  }

  return (
    <>
      <form onSubmit={handleFormSubmit} className="flex items-end gap-3">
        <div className="flex-1 min-w-0">
          <label
            htmlFor="centreId"
            className="block text-xs text-slate-500 mb-1"
          >
            Select a centre
          </label>
          <select
            id="centreId"
            name="centreId"
            aria-label="Select centre"
            value={centreId}
            onChange={(e) => setCentreId(e.target.value)}
            disabled={disabled || isPending}
            className="w-full bg-white border border-emerald-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22A05B] disabled:opacity-45 disabled:cursor-not-allowed"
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
        </div>

        <button
          type="submit"
          disabled={disabled || isPending}
          className="bg-[#22A05B] hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white font-medium py-2.5 px-4 rounded-lg text-sm transition whitespace-nowrap"
        >
          {isPending ? "Checking In..." : "Check In"}
        </button>
      </form>

      {showPlanModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-modal-title"
        >
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-sm w-full p-6 space-y-4">
            <div>
              <h3 id="plan-modal-title" className="text-base font-bold text-slate-800">
                Select Monthly Plan
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                This is your first check-in this month. Please select the plan you subscribed to.
              </p>
            </div>

            <div className="space-y-2">
              {plans.map((plan) => (
                <label
                  key={plan.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                    selectedPlanId === String(plan.id)
                      ? "border-[#22A05B] bg-emerald-50/60"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="membershipPlan"
                    value={plan.id}
                    checked={selectedPlanId === String(plan.id)}
                    onChange={(e) => setSelectedPlanId(e.target.value)}
                    className="accent-[#22A05B]"
                  />
                  <span className="text-sm font-medium text-slate-800">
                    {plan.name}
                  </span>
                </label>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPlanModal(false)}
                disabled={isPending}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 rounded-lg border border-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedPlanId || isPending}
                onClick={() => submitCheckIn(selectedPlanId)}
                className="px-4 py-2 text-sm font-medium text-white bg-[#22A05B] hover:bg-emerald-700 disabled:opacity-50 rounded-lg transition"
              >
                {isPending ? "Checking In..." : "Confirm & Check In"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

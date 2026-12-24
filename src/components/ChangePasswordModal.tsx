"use client";

import { useState, useTransition } from "react";
import { KeyRound } from "lucide-react";
import { changePasswordAction } from "@/actions/auth";

export function ChangePasswordModal() {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  function close() {
    setOpen(false);
    setStatus(null);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    setStatus(null);

    startTransition(async () => {
      const result = await changePasswordAction(formData);
      setStatus(result);
      if (result.ok) {
        form.reset();
        setTimeout(close, 1200);
      }
    });
  }

  const inputClass =
    "w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 bg-[#0B2142] hover:bg-[#143366] text-white text-xs font-medium px-4 py-2.5 rounded-lg transition"
      >
        <KeyRound className="w-4 h-4" />
        Update Password
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="change-password-title"
        >
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-md w-full p-6">
            <h3 id="change-password-title" className="text-base font-bold text-slate-800 mb-4">
              Update Password
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="current-password" className="block text-xs font-medium text-slate-600 mb-1">
                  Current Password
                </label>
                <input
                  id="current-password"
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                  disabled={isPending}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="new-password" className="block text-xs font-medium text-slate-600 mb-1">
                  New Password
                </label>
                <input
                  id="new-password"
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  disabled={isPending}
                  className={inputClass}
                />
              </div>

              {status && (
                <p className={`text-xs ${status.ok ? "text-emerald-600" : "text-red-600"}`}>
                  {status.message}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={close}
                  disabled={isPending}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="bg-[#22A05B] hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-medium px-4 py-2 rounded-lg transition"
                >
                  {isPending ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

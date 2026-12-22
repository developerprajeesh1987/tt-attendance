"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Mail, Lock } from "lucide-react";
import { loginAction, selectRoleAction } from "@/actions/auth";
import { LogoIcon } from "@/components/LogoIcon";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, null);
  const [selectedRole, setSelectedRole] = useState<string>("");

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col items-center justify-center p-4">
      <div className="bg-white w-full max-w-[420px] rounded-2xl shadow-sm border border-slate-200/90 p-8 sm:p-10">
        <div className="flex flex-col items-center text-center mb-8">
          <LogoIcon className="w-12 h-12 text-[#0B2142] mb-3" />
          <h1 className="text-xl font-bold text-[#0B2142]">GSK Table Tennis Centre</h1>
          <p className="text-sm text-slate-500 mt-1">Login to your account</p>
        </div>

        {state?.error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-xs font-medium">
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                name="identifier"
                type="text"
                required
                placeholder="Enter your email"
                className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D63DC]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                name="password"
                type="password"
                required
                placeholder="Enter your password"
                className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D63DC]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <input
              id="remember"
              name="remember"
              type="checkbox"
              className="w-4 h-4 rounded border-slate-300 text-[#1D63DC] focus:ring-[#1D63DC]"
            />
            <label htmlFor="remember" className="text-xs text-slate-600">
              Remember me
            </label>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-[#1D63DC] hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg text-sm transition shadow-sm"
          >
            {isPending ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="mt-5 text-center space-y-2">
          <p className="text-xs text-slate-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-[#1D63DC] hover:underline font-medium">
              Register
            </Link>
          </p>
          <div>
            <Link href="/" className="text-xs text-[#1D63DC] hover:underline font-medium">
              View Public Live Attendance &rarr;
            </Link>
          </div>
        </div>
      </div>

      {state?.selectRole && state.roles && state.roles.length > 1 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="select-role-title"
        >
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-sm w-full p-6 space-y-4">
            <div>
              <h2 id="select-role-title" className="text-base font-bold text-slate-800">
                Select Role for This Session
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Choose which role you want to use for this session.
              </p>
            </div>

            <form action={selectRoleAction} className="space-y-4">
              <input type="hidden" name="remember" value={String(Boolean(state.remember))} />
              <div className="space-y-2">
                {state.roles.map((r: string) => {
                  const active = (selectedRole || state.roles[0]) === r;
                  return (
                    <label
                      key={r}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                        active
                          ? "border-[#1D63DC] bg-blue-50/60"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={r}
                        checked={active}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="accent-[#1D63DC]"
                      />
                      <span className="text-sm font-medium text-slate-800">{r}</span>
                    </label>
                  );
                })}
              </div>

              <button
                type="submit"
                className="w-full bg-[#1D63DC] hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg text-sm transition"
              >
                Continue
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

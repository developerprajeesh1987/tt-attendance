"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Mail, Lock, User } from "lucide-react";
import { registerAction } from "@/actions/auth";
import { LogoIcon } from "@/components/LogoIcon";

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerAction, null);

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col items-center justify-center p-4">
      <div className="bg-white w-full max-w-[420px] rounded-2xl shadow-sm border border-slate-200/90 p-8 sm:p-10">
        <div className="flex flex-col items-center text-center mb-8">
          <LogoIcon className="w-12 h-12 text-[#0B2142] mb-3" />
          <h1 className="text-xl font-bold text-[#0B2142]">GSK Table Tennis Centre</h1>
          <p className="text-sm text-slate-500 mt-1">Create a new account</p>
        </div>

        {state?.error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-xs font-medium">
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div>
            <label htmlFor="fullName" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D63DC]"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1 italic">
              This will be displayed in the attendance board
            </p>
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                id="email"
                name="email"
                type="email"
                required
                className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D63DC]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                id="password"
                name="password"
                type="password"
                required
                className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D63DC]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-[#1D63DC] hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg text-sm transition shadow-sm"
          >
            {isPending ? "Creating account..." : "Register"}
          </button>
        </form>

        <div className="mt-5 text-center space-y-2">
          <p className="text-xs text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="text-[#1D63DC] hover:underline font-medium">
              Login
            </Link>
          </p>
          <div>
            <Link href="/" className="text-xs text-[#1D63DC] hover:underline font-medium">
              View Public Live Attendance &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

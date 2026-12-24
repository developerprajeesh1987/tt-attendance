"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, LogOut, UserCheck } from "lucide-react";

export function PublicNav({
  loggedIn,
  logoutAction,
}: {
  loggedIn: boolean;
  logoutAction: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  const linkClass = "text-slate-300 hover:text-white transition";

  const links = (
    <>
      <Link href={loggedIn ? "/dashboard" : "/"} className={linkClass}>
        {loggedIn ? "Dashboard" : "Home"}
      </Link>
      <Link
        href="/"
        className="text-white font-medium md:border-b-2 md:border-[#3B82F6] md:py-5"
      >
        Attendance
      </Link>
      {loggedIn ? (
        <>
          <Link href="/dashboard/profile" className={linkClass}>
            Profile
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className={`${linkClass} flex items-center gap-1.5`}
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </form>
        </>
      ) : (
        <Link href="/login" className={`${linkClass} flex items-center gap-1.5`}>
          <UserCheck className="w-4 h-4" />
          Login
        </Link>
      )}
    </>
  );

  return (
    <>
      <nav className="hidden md:flex items-center gap-7 text-sm">{links}</nav>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="md:hidden p-1.5 rounded-lg hover:bg-white/10 transition"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {open && (
        <nav
          onClick={() => setOpen(false)}
          className="md:hidden absolute left-0 right-0 top-16 z-40 bg-[#0B2142] border-t border-white/10 px-6 py-4 flex flex-col items-start gap-4 text-sm shadow-lg"
        >
          {links}
        </nav>
      )}
    </>
  );
}

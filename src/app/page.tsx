import Link from "next/link";
import { UserCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { calcDurationMinutes, getInitials } from "@/lib/format";
import { LiveTable } from "@/components/LiveTable";
import { LogoIcon } from "@/components/LogoIcon";

export const dynamic = "force-dynamic";

export default async function PublicLivePage() {
  const activeSessions = await prisma.attendanceSession.findMany({
    where: { checkedOutAt: null },
    include: { user: true, centre: true },
    orderBy: { checkedInAt: "asc" },
  });

  const initialSessions = activeSessions.map((s) => ({
    id: s.id,
    centreId: s.centreId,
    centreName: s.centre.name,
    memberName: s.user.fullName,
    initials: getInitials(s.user.fullName),
    checkedInAt: s.checkedInAt.toISOString(),
    durationMinutes: calcDurationMinutes(s.checkedInAt),
  }));

  return (
    <div className="min-h-screen bg-[#F4F6F9]">
      {/* Top Navbar */}
      <header className="bg-[#0B2142] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <LogoIcon className="w-8 h-8 text-white" />
            <div>
              <div className="font-semibold text-sm leading-tight">Table Tennis Centre</div>
              <div className="text-[11px] text-slate-300">Attendance</div>
            </div>
          </Link>

          <nav className="flex items-center gap-7 text-sm">
            <Link href="/" className="text-slate-300 hover:text-white transition">
              Home
            </Link>
            <Link
              href="/"
              className="text-white font-medium border-b-2 border-[#3B82F6] py-5"
            >
              Attendance (Live)
            </Link>
            <Link
              href="/login"
              className="text-slate-300 hover:text-white flex items-center gap-1.5 transition"
              title="Member / Admin Login"
            >
              <UserCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Login</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#081933] via-[#123366] to-[#0B2142] text-white pt-14 pb-28 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Live Attendance</h1>
          <p className="text-slate-200 mt-2.5 text-sm sm:text-base">
            See who is currently playing at our centres
          </p>
        </div>
      </section>

      {/* Live Table Card */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 -mt-16 pb-16 relative z-10">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-slate-800 mb-4">Current Checked In Members</h2>
          <LiveTable initialSessions={initialSessions} />
        </div>
      </main>
    </div>
  );
}

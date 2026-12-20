import Link from "next/link";
import { UserCheck, MapPin, Users, LogOut } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";
import { calcDurationMinutes, getInitials } from "@/lib/format";
import { LiveTable } from "@/components/LiveTable";
import { LogoIcon } from "@/components/LogoIcon";

export const dynamic = "force-dynamic";

export default async function PublicLivePage() {
  // Start of today (00:00:00.000)
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [session, centres, todaySessions, plannedUsers] = await Promise.all([
    getSession(),
    prisma.centre.findMany({
      orderBy: { name: "asc" },
    }),
    prisma.attendanceSession.findMany({
      where: {
        checkedInAt: {
          gte: startOfToday,
        },
      },
      include: { user: true, centre: true },
      orderBy: { checkedInAt: "desc" },
    }),
    prisma.user.findMany({
      where: {
        plannedNote: { not: null },
        plannedNoteUpdatedAt: { gte: startOfToday },
      },
      select: {
        id: true,
        fullName: true,
        plannedNote: true,
        plannedCentreId: true,
      },
      orderBy: { plannedNoteUpdatedAt: "desc" },
    }),
  ]);

  // All sessions from today (both checked in & checked out) for the table
  const initialSessions = todaySessions.map((s) => ({
    id: s.id,
    centreId: s.centreId,
    centreName: s.centre.name,
    memberName: s.user.fullName,
    initials: getInitials(s.user.fullName),
    checkedInAt: s.checkedInAt.toISOString(),
    checkedOutAt: s.checkedOutAt ? s.checkedOutAt.toISOString() : null,
    durationMinutes: calcDurationMinutes(s.checkedInAt, s.checkedOutAt ?? undefined),
  }));

  // Only currently active sessions (checkedOutAt === null) for the centre cards
  const activeSessions = todaySessions.filter((s) => s.checkedOutAt === null);

  const centreSummaries = centres.map((centre) => {
    const centreSessions = activeSessions.filter(
      (s) => s.centreId === centre.id
    );
    const centrePlanned = plannedUsers.filter(
      (u) => u.plannedCentreId === centre.id
    );

    return {
      id: centre.id,
      name: centre.name,
      activeCount: centreSessions.length,
      members: centreSessions.map((s) => ({
        id: s.id,
        name: s.user.fullName,
        initials: getInitials(s.user.fullName),
      })),
      planned: centrePlanned.map((u) => ({
        id: u.id,
        firstName: u.fullName.split(" ")[0].toLowerCase(),
        note: u.plannedNote,
      })),
    };
  });

  return (
    <div className="min-h-screen bg-[#F4F6F9]">
      {/* Top Navbar */}
      <header className="bg-[#0B2142] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <LogoIcon className="w-8 h-8 text-white" />
            <div>
              <div className="font-semibold text-sm leading-tight">GSK</div>
              <div className="text-[11px] text-slate-300">Attendance</div>
            </div>
          </Link>

          <nav className="flex items-center gap-7 text-sm">
            {session ? (
              <Link href="/dashboard" className="text-slate-300 hover:text-white transition">
                Dashboard
              </Link>
            ) : (
              <Link href="/" className="text-slate-300 hover:text-white transition">
                Home
              </Link>
            )}
            <Link
              href="/"
              className="text-white font-medium border-b-2 border-[#3B82F6] py-5"
            >
              Attendance (Live)
            </Link>
            {session ? (
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="text-slate-300 hover:text-white flex items-center gap-1.5 transition"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </form>
            ) : (
              <Link
                href="/login"
                className="text-slate-300 hover:text-white flex items-center gap-1.5 transition"
                title="Member / Admin Login"
              >
                <UserCheck className="w-4 h-4" />
                <span className="hidden sm:inline">Login</span>
              </Link>
            )}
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

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 -mt-16 pb-16 relative z-10 space-y-6">
        {/* Centre Overview Cards */}
        <section aria-label="Centre Summary">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {centreSummaries.map((centre) => (
              <div
                key={centre.id}
                className="bg-white rounded-xl shadow-sm border border-slate-200/80 p-5 flex flex-col justify-between"
              >
                {/* Card Header: Centre Name & Count */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#0B2142]/5 text-[#0B2142] flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-slate-800 truncate">
                        {centre.name}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            centre.activeCount > 0
                              ? "bg-emerald-500 animate-pulse"
                              : "bg-slate-300"
                          }`}
                        />
                        {centre.activeCount > 0 ? "Active now" : "No active players"}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="flex items-center justify-end gap-1 text-xl font-bold text-[#0B2142]">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span>{centre.activeCount}</span>
                    </div>
                    <div className="text-[11px] font-medium text-slate-400">
                      {centre.activeCount === 1 ? "Member" : "Members"}
                    </div>
                  </div>
                </div>

                {/* Active Member Names List */}
                <div className="mt-4 pt-3.5 border-t border-slate-100">
                  {centre.members.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {centre.members.map((member) => (
                        <span
                          key={member.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700"
                        >
                          <span className="w-4 h-4 rounded-full bg-[#0B2142] text-white text-[9px] font-semibold flex items-center justify-center shrink-0">
                            {member.initials}
                          </span>
                          <span className="truncate max-w-[140px]">
                            {member.name}
                          </span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      Nobody checked in right now
                    </p>
                  )}

                  {centre.planned.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <p className="text-[11px] font-bold text-slate-500 tracking-wide mb-1.5">
                        Planning to come
                      </p>
                      <ul className="space-y-1 text-xs text-slate-700">
                        {centre.planned.map((p) => (
                          <li key={p.id}>
                            <span className="font-medium text-slate-900">
                              {p.firstName}:
                            </span>{" "}
                            {p.note}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Live Table Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-slate-800 mb-4">Checked In Members</h2>
          <LiveTable initialSessions={initialSessions} />
        </div>
      </main>
    </div>
  );
}
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  CalendarCheck,
  User,
  UserCircle,
  Users,
  LogOut,
  MapPin,
  Clock,
  Timer,
  LogIn,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  calcDurationMinutes,
  formatDuration,
  formatTime,
  getInitials,
} from "@/lib/format";
import { checkOutAction } from "@/actions/attendance";
import { approveCoachingSessionAction } from "@/actions/coaching";
import { CheckInForm } from "@/components/CheckInForm";
import { PlannedNoteForm } from "@/components/PlannedNoteForm";
import { logoutAction } from "@/actions/auth";
import { LogoIcon } from "@/components/LogoIcon";
import { SidebarFrame } from "@/components/SidebarFrame";

export const dynamic = "force-dynamic";

export default async function MemberDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { defaultCentre: true },
  });
  if (!user) redirect("/login");

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const activeSession = await prisma.attendanceSession.findFirst({
    where: { userId: user.id, checkedOutAt: null },
    include: { centre: true },
    orderBy: { checkedInAt: "desc" },
  });

  const latestTodaySession =
    activeSession ||
    (await prisma.attendanceSession.findFirst({
      where: { userId: user.id, checkedInAt: { gte: startOfDay } },
      include: { centre: true },
      orderBy: { checkedInAt: "desc" },
    }));

  const now = new Date();
  const [centres, plans, currentSubscription, coachingSessions] =
    await Promise.all([
      prisma.centre.findMany({
        orderBy: { id: "asc" },
      }),
      prisma.membershipPlan.findMany({
        orderBy: { id: "asc" },
      }),
      prisma.monthlySubscription.findUnique({
        where: {
          userId_year_month: {
            userId: user.id,
            year: now.getFullYear(),
            month: now.getMonth() + 1,
          },
        },
        include: { plan: true },
      }),
      prisma.coachingSession.findMany({
        where: { studentId: user.id },
        include: { centre: { select: { name: true } } },
        orderBy: { date: "desc" },
      }),
    ]);

  const centreName =
    latestTodaySession?.centre.name ||
    user.defaultCentre?.name ||
    "Main Centre";
  const durationMins = latestTodaySession
    ? calcDurationMinutes(
        latestTodaySession.checkedInAt,
        latestTodaySession.checkedOutAt
      )
    : 0;
  const firstName = user.fullName.split(" ")[0];
  const todayPlannedNote =
    user.plannedNote &&
    user.plannedNoteUpdatedAt &&
    user.plannedNoteUpdatedAt >= startOfDay
      ? user.plannedNote
      : "";

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC]">
      {/* Left Sidebar / Mobile Nav */}
      <SidebarFrame>
        <div className="flex flex-col">
          <div className="hidden md:flex items-center gap-2.5 px-2 py-3 mb-6">
            <LogoIcon className="w-7 h-7 text-white" />
            <span className="font-semibold text-sm">Table Tennis Centre</span>
          </div>

          <nav className="flex flex-col gap-1 text-sm">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 bg-[#1B3B6F] text-white px-3.5 py-2.5 rounded-lg font-medium"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
            {session.role === "ADMIN" ? (
              <Link
                href="/admin/live"
                className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg transition"
              >
                <CalendarCheck className="w-4 h-4" />
                Live Attendance
              </Link>
            ) : (
              <Link
                href="/dashboard/history"
                className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg transition"
              >
                <CalendarCheck className="w-4 h-4" />
                My Attendance
              </Link>
            )}
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg transition"
            >
              <UserCircle className="w-4 h-4" />
              Profile
            </Link>
            <Link
              href="/"
              className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg transition"
            >
              <User className="w-4 h-4" />
              Public Board
            </Link>
            {session.role === "COACH" && (
              <Link
                href="/dashboard/students"
                className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg transition"
              >
                <Users className="w-4 h-4" />
                Students
              </Link>
            )}
          </nav>
        </div>

        <form action={logoutAction} className="shrink-0">
          <button
            type="submit"
            className="w-full flex items-center gap-2 md:gap-3 text-slate-300 hover:text-white px-3 py-2 md:px-3.5 md:py-2.5 text-sm transition whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Logout
          </button>
        </form>
      </SidebarFrame>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-10 max-w-5xl">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Welcome, {firstName}!
            </h1>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {centreName}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#475569] text-white text-xs font-semibold flex items-center justify-center">
              {getInitials(user.fullName)}
            </span>
            <span className="text-sm font-medium text-slate-700">
              {user.fullName}
            </span>
          </div>
        </div>

        {/* Check In / Check Out Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-[#F2FBF6] border border-emerald-100 rounded-xl p-6">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-[#22A05B] flex items-center justify-center mb-4">
              <LogIn className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Check In</h2>
            <p className="text-xs text-slate-500 mt-1 mb-6">
              Start your playing session
            </p>
            <CheckInForm
              centres={centres}
              plans={plans}
              disabled={Boolean(activeSession) || centres.length === 0}
              needsMonthlyPlan={
                session.role === "MEMBER" &&
                (!currentSubscription ||
                  currentSubscription.plan.type === "HOURLY")
              }
            />
          </div>

          <div className="bg-[#FFF6F6] border border-red-100 rounded-xl p-6">
            <div className="w-10 h-10 rounded-full bg-red-100 text-[#EB5757] flex items-center justify-center mb-4">
              <LogOut className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Check Out</h2>
            <p className="text-xs text-slate-500 mt-1 mb-6">End your session</p>
            <form action={checkOutAction}>
              <button
                type="submit"
                disabled={!activeSession}
                className="w-full bg-[#EB5757] hover:bg-red-600 disabled:opacity-45 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg text-sm transition"
              >
                Check Out
              </button>
            </form>
          </div>
        </div>

        {/* Today's Summary */}
        <div className="mt-8">
          <h3 className="text-sm font-bold text-slate-800 mb-3">
            Today&apos;s Summary
          </h3>
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 grid sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x sm:divide-slate-100">
            <div className="flex items-center gap-3.5 sm:pr-6">
              <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Checked In At</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {latestTodaySession
                    ? formatTime(latestTodaySession.checkedInAt)
                    : "--:--"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Checked Out At</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {latestTodaySession
                    ? formatTime(latestTodaySession.checkedOutAt)
                    : "--:--"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 sm:px-6">
              <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
                <Timer className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Duration</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {formatDuration(durationMins)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 sm:pl-6">
              <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Centre</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {centreName}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Planning to come? */}
        <div className="mt-8">
          <h3 className="text-sm font-bold text-slate-800">
            Planning to come?
          </h3>
          <p className="text-xs text-slate-500 mt-1 mb-3">
            Let others know which centre you're planning to visit.
          </p>
          <div className="bg-white border border-slate-200/90 rounded-xl p-5">
            <PlannedNoteForm centres={centres} defaultNote={todayPlannedNote} />
          </div>
        </div>

        {/* Coaching Sessions */}
        {coachingSessions.length > 0 && (
          <div className="mt-8">
            <h3 className="text-sm font-bold text-slate-800 mb-3">
              Coaching Sessions
            </h3>
            <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-5">Date</th>
                    <th className="py-3 px-5">Centre</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {coachingSessions.map((cs) => (
                    <tr key={cs.id}>
                      <td className="py-3.5 px-5 text-slate-600">
                        {cs.date.toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-5 text-slate-700">
                        {cs.centre.name}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            cs.status === "COMPLETED"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {cs.status === "COMPLETED"
                            ? "Completed"
                            : "Pending Approval"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {cs.status === "PENDING_APPROVAL" && (
                          <form
                            action={approveCoachingSessionAction}
                            className="inline"
                          >
                            <input type="hidden" name="id" value={cs.id} />
                            <button
                              type="submit"
                              className="bg-[#22A05B] hover:bg-emerald-700 text-white font-medium py-1.5 px-3.5 rounded-lg text-xs transition"
                            >
                              Approve
                            </button>
                          </form>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  User,
  UserCircle,
  Users,
  LogOut,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "@/actions/auth";
import { LogoIcon } from "@/components/LogoIcon";
import { SidebarFrame } from "@/components/SidebarFrame";
import { AddCoachingSessionModal } from "@/components/AddCoachingSessionModal";

export const dynamic = "force-dynamic";

export default async function CoachStudentsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "COACH") redirect("/dashboard");

  const [students, centres, sessions] = await Promise.all([
    prisma.user.findMany({
      where: { coachId: session.userId },
      select: { id: true, fullName: true, mobile: true, email: true },
      orderBy: { fullName: "asc" },
    }),
    prisma.centre.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, name: true },
      orderBy: { id: "asc" },
    }),
    prisma.coachingSession.findMany({
      where: { coachId: session.userId },
      include: {
        student: { select: { fullName: true } },
        centre: { select: { name: true } },
      },
      orderBy: { date: "desc" },
    }),
  ]);

  const todayStr = new Date().toISOString().slice(0, 10);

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
              className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg transition"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
            <Link
              href="/dashboard/history"
              className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg transition"
            >
              <CalendarCheck className="w-4 h-4" />
              My Attendance
            </Link>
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
              Live Board
            </Link>
            <Link
              href="/dashboard/students"
              className="flex items-center gap-3 bg-[#1B3B6F] text-white px-3.5 py-2.5 rounded-lg font-medium"
            >
              <Users className="w-4 h-4" />
              Students
            </Link>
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
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-10 max-w-5xl space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-800">Students</h1>
          <AddCoachingSessionModal
            students={students.map((s) => ({ id: s.id, name: s.fullName }))}
            centres={centres}
            defaultDate={todayStr}
          />
        </div>

        {/* Assigned Students */}
        <section>
          <h2 className="text-sm font-bold text-slate-800 mb-3">Assigned Students</h2>
          <div className="bg-white border border-slate-200/90 rounded-xl p-5">
            {students.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No students assigned yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {students.map((s) => (
                  <span
                    key={s.id}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-sm font-medium"
                  >
                    {s.fullName}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Completed Sessions */}
        <section>
          <h2 className="text-sm font-bold text-slate-800 mb-3">Completed Sessions</h2>
          <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-5">User</th>
                  <th className="py-3 px-5">Centre</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      No sessions recorded yet.
                    </td>
                  </tr>
                ) : (
                  sessions.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3.5 px-5 text-slate-600">
                        {s.date.toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-5 font-medium text-slate-800">
                        {s.student.fullName}
                      </td>
                      <td className="py-3.5 px-5 text-slate-700">{s.centre.name}</td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            s.status === "COMPLETED"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {s.status === "COMPLETED" ? "Completed" : "Pending Approval"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

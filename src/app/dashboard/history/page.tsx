import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, CalendarCheck, User, UserCircle, LogOut } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calcDurationMinutes, formatDuration, formatTime } from "@/lib/format";
import { logoutAction } from "@/actions/auth";
import { LogoIcon } from "@/components/LogoIcon";
import { SidebarFrame } from "@/components/SidebarFrame";

export const dynamic = "force-dynamic";

export default async function MemberHistoryPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const history = await prisma.attendanceSession.findMany({
    where: { userId: session.userId },
    include: { centre: true },
    orderBy: { checkedInAt: "desc" },
    take: 30,
  });

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC]">
      <SidebarFrame>
        <div>
          <div className="hidden md:flex items-center gap-2.5 px-2 py-3 mb-6">
            <LogoIcon className="w-7 h-7 text-white" />
            <span className="font-semibold text-sm">Table Tennis Centre</span>
          </div>
          <nav className="space-y-1 text-sm">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg"
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </Link>
            <Link
              href="/dashboard/history"
              className="flex items-center gap-3 bg-[#1B3B6F] text-white px-3.5 py-2.5 rounded-lg font-medium"
            >
              <CalendarCheck className="w-4 h-4" /> My Attendance
            </Link>
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg"
            >
              <UserCircle className="w-4 h-4" /> Profile
            </Link>
            <Link
              href="/"
              className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg"
            >
              <User className="w-4 h-4" /> Live Board
            </Link>
          </nav>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-3 text-slate-300 hover:text-white px-3.5 py-2.5 text-sm"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </form>
      </SidebarFrame>

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 max-w-5xl">
        <h1 className="text-xl font-bold text-slate-800 mb-6">My Attendance History</h1>
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">Date</th>
                <th className="py-3 px-5">Centre</th>
                <th className="py-3 px-5">Checked In</th>
                <th className="py-3 px-5">Checked Out</th>
                <th className="py-3 px-5">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 px-5 text-slate-700">
                    {item.checkedInAt.toLocaleDateString()}
                  </td>
                  <td className="py-3 px-5 font-medium text-slate-800">{item.centre.name}</td>
                  <td className="py-3 px-5 text-slate-600">{formatTime(item.checkedInAt)}</td>
                  <td className="py-3 px-5 text-slate-600">
                    {item.checkedOutAt ? (
                      formatTime(item.checkedOutAt)
                    ) : (
                      <span className="text-emerald-600 font-medium">Active</span>
                    )}
                  </td>
                  <td className="py-3 px-5 text-slate-600">
                    {formatDuration(calcDurationMinutes(item.checkedInAt, item.checkedOutAt))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

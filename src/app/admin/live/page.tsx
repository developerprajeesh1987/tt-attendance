import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calcDurationMinutes, formatDuration, formatTime, getInitials } from "@/lib/format";
import { AdminShell } from "@/components/AdminShell";
import { AdminLiveClient } from "@/components/AdminLiveClient";
import { checkOutAllTodayAction } from "@/actions/attendance";

export const dynamic = "force-dynamic";

export default async function AdminLivePage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [centres, activeSessions, todaySessions] = await Promise.all([
    prisma.centre.findMany({ where: { status: "ACTIVE" }, orderBy: { id: "asc" } }),
    prisma.attendanceSession.findMany({
      where: { checkedOutAt: null },
      include: { user: true, centre: true },
      orderBy: { checkedInAt: "asc" },
    }),
    prisma.attendanceSession.findMany({
      where: { checkedInAt: { gte: startOfDay } },
      include: { user: true, centre: true },
      orderBy: { checkedInAt: "desc" },
    }),
  ]);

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
    <AdminShell activeTab="live">
      <div className="flex items-center justify-between mb-4">
        <form className="ml-auto" action={checkOutAllTodayAction}>
          <button
            type="submit"
            disabled={initialSessions.length === 0}
            className="bg-[#EB5757] hover:bg-red-600 disabled:opacity-45 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg text-sm transition"
          >
            Checkout All
          </button>
        </form>
      </div>
      <AdminLiveClient centres={centres} initialSessions={initialSessions} />

      {/* All Members Checked In Today */}
      <div className="mt-8 bg-white rounded-xl border border-slate-200/90 p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-800 mb-4">
          All Members Checked In Today ({todaySessions.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Centre</th>
                <th className="py-3 px-4">Check In</th>
                <th className="py-3 px-4">Check Out</th>
                <th className="py-3 px-4">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {todaySessions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No members checked in today.
                  </td>
                </tr>
              ) : (
                todaySessions.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-medium text-slate-800">{s.user.fullName}</td>
                    <td className="py-3 px-4 text-slate-700">{s.centre.name}</td>
                    <td className="py-3 px-4 text-slate-600">{formatTime(s.checkedInAt)}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {s.checkedOutAt ? (
                        formatTime(s.checkedOutAt)
                      ) : (
                        <span className="text-emerald-600 font-medium">Playing Now</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {formatDuration(calcDurationMinutes(s.checkedInAt, s.checkedOutAt))}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}

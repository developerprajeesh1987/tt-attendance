import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calcDurationMinutes, formatDuration, formatTime } from "@/lib/format";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const recentSessions = await prisma.attendanceSession.findMany({
    include: { user: true, centre: true },
    orderBy: { checkedInAt: "desc" },
    take: 50,
  });

  return (
    <AdminShell activeTab="reports">
      <h1 className="text-xl font-bold text-slate-800 mb-6">Attendance Reports</h1>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-5">Date</th>
              <th className="py-3 px-5">Centre</th>
              <th className="py-3 px-5">Member</th>
              <th className="py-3 px-5">Check In</th>
              <th className="py-3 px-5">Check Out</th>
              <th className="py-3 px-5">Duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recentSessions.map((s) => (
              <tr key={s.id}>
                <td className="py-3.5 px-5 text-slate-600">
                  {s.checkedInAt.toLocaleDateString()}
                </td>
                <td className="py-3.5 px-5 text-slate-700">{s.centre.name}</td>
                <td className="py-3.5 px-5 font-medium text-slate-800">{s.user.fullName}</td>
                <td className="py-3.5 px-5 text-slate-600">{formatTime(s.checkedInAt)}</td>
                <td className="py-3.5 px-5 text-slate-600">
                  {s.checkedOutAt ? (
                    formatTime(s.checkedOutAt)
                  ) : (
                    <span className="text-emerald-600 font-medium">Playing Now</span>
                  )}
                </td>
                <td className="py-3.5 px-5 text-slate-600">
                  {formatDuration(calcDurationMinutes(s.checkedInAt, s.checkedOutAt))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calcDurationMinutes, formatDuration, formatTime } from "@/lib/format";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ centreId?: string; month?: string; userId?: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const params = await searchParams;
  const centreId = params.centreId ? Number(params.centreId) : undefined;
  const userId = params.userId ? Number(params.userId) : undefined;
  const monthParam = params.month || "";

  let checkedInFilter: { gte: Date; lt: Date } | undefined;
  if (/^\d{4}-\d{2}$/.test(monthParam)) {
    const [yearStr, monthStr] = monthParam.split("-");
    const year = Number(yearStr);
    const monthIndex = Number(monthStr) - 1;
    checkedInFilter = {
      gte: new Date(year, monthIndex, 1),
      lt: new Date(year, monthIndex + 1, 1),
    };
  }

  const [centres, members, recentSessions] = await Promise.all([
    prisma.centre.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({
      select: { id: true, fullName: true },
      orderBy: { fullName: "asc" },
    }),
    prisma.attendanceSession.findMany({
      where: {
        ...(centreId ? { centreId } : {}),
        ...(userId ? { userId } : {}),
        ...(checkedInFilter ? { checkedInAt: checkedInFilter } : {}),
      },
      include: { user: true, centre: true },
      orderBy: { checkedInAt: "desc" },
      take: 50,
    }),
  ]);

  const userIds = Array.from(new Set(recentSessions.map((s) => s.userId)));
  const subscriptions = userIds.length
    ? await prisma.monthlySubscription.findMany({
        where: { userId: { in: userIds } },
        include: { plan: true },
      })
    : [];

  const planByUserMonth = new Map(
    subscriptions.map((sub) => [`${sub.userId}-${sub.year}-${sub.month}`, sub.plan.name])
  );

  const hasFilters = Boolean(centreId || userId || monthParam);

  return (
    <AdminShell activeTab="reports">
      <h1 className="text-xl font-bold text-slate-800 mb-6">Attendance Reports</h1>

      <form
        method="GET"
        className="bg-white rounded-xl border border-slate-200 p-4 mb-6 flex flex-wrap items-end gap-4"
      >
        <div className="min-w-[160px] flex-1">
          <label htmlFor="centreId" className="block text-xs font-medium text-slate-600 mb-1">
            Centre
          </label>
          <select
            id="centreId"
            name="centreId"
            defaultValue={centreId ? String(centreId) : ""}
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          >
            <option value="">All Centres</option>
            {centres.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-[160px] flex-1">
          <label htmlFor="month" className="block text-xs font-medium text-slate-600 mb-1">
            Month
          </label>
          <input
            id="month"
            type="month"
            name="month"
            defaultValue={monthParam}
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          />
        </div>

        <div className="min-w-[160px] flex-1">
          <label htmlFor="userId" className="block text-xs font-medium text-slate-600 mb-1">
            Member
          </label>
          <select
            id="userId"
            name="userId"
            defaultValue={userId ? String(userId) : ""}
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          >
            <option value="">All Members</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="bg-[#0B2142] hover:bg-[#143366] text-white font-medium py-2 px-4 rounded-lg text-sm transition"
          >
            Filter
          </button>
          {hasFilters && (
            <Link
              href="/admin/reports"
              className="py-2 px-3 text-sm text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg"
            >
              Clear
            </Link>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-5">Date</th>
              <th className="py-3 px-5">Centre</th>
              <th className="py-3 px-5">Member</th>
              <th className="py-3 px-5">Plan</th>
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
                <td className="py-3.5 px-5 text-slate-600">
                  {planByUserMonth.get(
                    `${s.userId}-${s.checkedInAt.getFullYear()}-${s.checkedInAt.getMonth() + 1}`
                  ) ?? "—"}
                </td>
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

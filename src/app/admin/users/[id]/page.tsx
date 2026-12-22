import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Mail, Phone, Shield } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getInitials } from "@/lib/format";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const { id } = await params;
  const userId = Number(id);
  if (!Number.isInteger(userId) || userId <= 0) notFound();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      coach: { select: { id: true, fullName: true } },
      assignedMembers: {
        select: { id: true, fullName: true, role: true },
        orderBy: { fullName: "asc" },
      },
      coachSessions: {
        include: {
          student: { select: { fullName: true } },
          centre: { select: { name: true } },
        },
        orderBy: { date: "desc" },
      },
    },
  });
  if (!user) notFound();

  return (
    <AdminShell activeTab="users">
      <div className="mb-6">
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Users
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-lg">
        <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
          <div className="w-14 h-14 rounded-full bg-[#0B2142] text-white text-lg font-bold flex items-center justify-center shrink-0">
            {getInitials(user.fullName)}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">{user.fullName}</h1>
            <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
              <Shield className="w-3 h-3" />
              {user.role}
            </span>
          </div>
        </div>

        <dl className="mt-5 space-y-4 text-sm">
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <dt className="text-xs text-slate-500">Email</dt>
              <dd className="font-medium text-slate-800">{user.email || "—"}</dd>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <dt className="text-xs text-slate-500">Phone</dt>
              <dd className="font-medium text-slate-800">{user.mobile || "—"}</dd>
            </div>
          </div>

          {user.coach && (
            <div>
              <dt className="text-xs text-slate-500">Assigned Coach</dt>
              <dd className="font-medium text-slate-800 mt-0.5">
                <Link
                  href={`/admin/users/${user.coach.id}`}
                  className="text-blue-600 hover:underline"
                >
                  {user.coach.fullName}
                </Link>
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">
            Assigned Users
          </h2>
          {user.assignedMembers.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No assigned users</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {user.assignedMembers.map((m) => (
                <li key={m.id}>
                  <Link
                    href={`/admin/users/${m.id}`}
                    className="font-medium text-slate-800 hover:text-blue-600 hover:underline"
                  >
                    {m.fullName}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {user.role === "COACH" && (
        <div className="mt-8 bg-white rounded-xl border border-slate-200 overflow-hidden max-w-3xl">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-sm font-bold text-slate-800">Coaching Sessions</h2>
          </div>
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
              {user.coachSessions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    No coaching sessions conducted yet.
                  </td>
                </tr>
              ) : (
                user.coachSessions.map((cs) => (
                  <tr key={cs.id}>
                    <td className="py-3.5 px-5 text-slate-600">
                      {cs.date.toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-5 font-medium text-slate-800">
                      {cs.student.fullName}
                    </td>
                    <td className="py-3.5 px-5 text-slate-700">{cs.centre.name}</td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          cs.status === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {cs.status === "COMPLETED" ? "Completed" : "Pending Approval"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const users = await prisma.user.findMany({
    include: { defaultCentre: true },
    orderBy: { id: "asc" },
  });

  return (
    <AdminShell activeTab="users">
      <h1 className="text-xl font-bold text-slate-800 mb-6">Users & Members</h1>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-5">Name</th>
              <th className="py-3 px-5">Email</th>
              <th className="py-3 px-5">Mobile</th>
              <th className="py-3 px-5">Default Centre</th>
              <th className="py-3 px-5">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-3.5 px-5 font-medium text-slate-800">{u.fullName}</td>
                <td className="py-3.5 px-5 text-slate-600">{u.email || "-"}</td>
                <td className="py-3.5 px-5 text-slate-600">{u.mobile || "-"}</td>
                <td className="py-3.5 px-5 text-slate-600">{u.defaultCentre?.name || "-"}</td>
                <td className="py-3.5 px-5">
                  <span className="px-2.5 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                    {u.role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

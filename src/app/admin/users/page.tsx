import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/AdminShell";
import { deleteUserAction } from "@/actions/users";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const users = await prisma.user.findMany({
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
              <th className="py-3 px-5">Role</th>
              <th className="py-3 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-3.5 px-5 font-medium text-slate-800">{u.fullName}</td>
                <td className="py-3.5 px-5 text-slate-600">{u.email || "-"}</td>
                <td className="py-3.5 px-5 text-slate-600">{u.mobile || "-"}</td>
                <td className="py-3.5 px-5">
                  <span className="px-2.5 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                    {u.role}
                  </span>
                </td>
                <td className="py-3.5 px-5 text-right">
                  {u.id !== session.userId && (
                    <form action={deleteUserAction} className="inline">
                      <input type="hidden" name="id" value={u.id} />
                      <button
                        type="submit"
                        className="bg-red-50 hover:bg-red-100 text-red-600 font-medium py-1.5 px-3.5 rounded-lg text-xs transition"
                      >
                        Delete
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

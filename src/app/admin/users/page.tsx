import { redirect } from "next/navigation";
import Link from "next/link";
import { Eye, Save, Trash2 } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/AdminShell";
import { AssignCoachButton } from "@/components/AssignCoachButton";
import { createUserAction, updateUserAction, deleteUserAction } from "@/actions/users";

export const dynamic = "force-dynamic";

const ALL_ROLES = ["MEMBER", "COACH", "OFFICE_ADMIN", "ADMIN"] as const;
const PAGE_SIZE = 100;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const params = await searchParams;
  const requestedPage = Number(params.page) || 1;
  const totalUsers = await prisma.user.count();
  const totalPages = Math.max(1, Math.ceil(totalUsers / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, requestedPage), totalPages);

  const [users, coaches] = await Promise.all([
    prisma.user.findMany({
      orderBy: { id: "asc" },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.user.findMany({
      where: {
        OR: [{ role: "COACH" }, { roles: { has: "COACH" } }],
      },
      select: { id: true, fullName: true },
      orderBy: { fullName: "asc" },
    }),
  ]);

  return (
    <AdminShell activeTab="users">
      <h1 className="text-xl font-bold text-slate-800 mb-6">Users & Members</h1>

      {/* Add User */}
      <form
        action={createUserAction}
        className="bg-white rounded-xl border border-slate-200 p-5 mb-6 flex flex-wrap items-end gap-3"
      >
        <div className="flex-1 min-w-[180px]">
          <label htmlFor="new-user-name" className="block text-xs font-medium text-slate-600 mb-1">
            Name
          </label>
          <input
            id="new-user-name"
            name="fullName"
            type="text"
            required
            placeholder="Full name"
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          />
        </div>
        <div className="flex-1 min-w-[180px]">
          <label htmlFor="new-user-email" className="block text-xs font-medium text-slate-600 mb-1">
            Email
          </label>
          <input
            id="new-user-email"
            name="email"
            type="email"
            placeholder="Email address"
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <label htmlFor="new-user-mobile" className="block text-xs font-medium text-slate-600 mb-1">
            Mobile
          </label>
          <input
            id="new-user-mobile"
            name="mobile"
            type="text"
            placeholder="Mobile number"
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          />
        </div>
        <div>
          <span className="block text-xs font-medium text-slate-600 mb-1.5">
            Roles
          </span>
          <div className="flex flex-wrap items-center gap-3 py-1.5">
            {ALL_ROLES.map((r) => (
              <label key={r} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="roles"
                  value={r}
                  defaultChecked={r === "MEMBER"}
                  className="accent-[#0B2142]"
                />
                {r}
              </label>
            ))}
          </div>
        </div>
        <button
          type="submit"
          className="bg-[#0B2142] hover:bg-[#143366] text-white font-medium py-2 px-4 rounded-lg text-sm transition"
        >
          Add User
        </button>
      </form>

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
            {users.map((u) => {
              const formId = `edit-user-${u.id}`;
              return (
                <tr key={u.id}>
                  <td className="py-3 px-5">
                    <input
                      form={formId}
                      type="text"
                      name="fullName"
                      defaultValue={u.fullName}
                      required
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm text-slate-800"
                    />
                  </td>
                  <td className="py-3 px-5 text-slate-600">{u.email || "-"}</td>
                  <td className="py-3 px-5">
                    <input
                      form={formId}
                      type="text"
                      name="mobile"
                      defaultValue={u.mobile || ""}
                      placeholder="-"
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm text-slate-700"
                    />
                  </td>
                  <td className="py-3 px-5">
                    <div className="flex flex-wrap gap-2">
                      {ALL_ROLES.map((r) => {
                        const checked =
                          u.roles.length > 0 ? u.roles.includes(r) : u.role === r;
                        return (
                          <label
                            key={r}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 cursor-pointer"
                          >
                            <input
                              form={formId}
                              type="checkbox"
                              name="roles"
                              value={r}
                              defaultChecked={checked}
                              className="accent-[#0B2142]"
                            />
                            {r}
                          </label>
                        );
                      })}
                    </div>
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    <AssignCoachButton
                      userId={u.id}
                      currentCoachId={u.coachId}
                      coaches={coaches}
                    />
                    <Link
                      href={`/admin/users/${u.id}`}
                      title="View user"
                      aria-label="View user"
                      className="inline-flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-700 p-1.5 rounded-lg transition mr-2 align-middle"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <form id={formId} action={updateUserAction} className="inline">
                      <input type="hidden" name="id" value={u.id} />
                      <button
                        type="submit"
                        title="Save user"
                        aria-label="Save user"
                        className="inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 p-1.5 rounded-lg transition mr-2 align-middle"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                    </form>
                    {u.id !== session.userId && (
                      <form action={deleteUserAction} className="inline">
                        <input type="hidden" name="id" value={u.id} />
                        <button
                          type="submit"
                          title="Delete user"
                          aria-label="Delete user"
                          className="inline-flex items-center justify-center bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded-lg transition align-middle"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <span>
            Page {currentPage} of {totalPages} ({totalUsers} users)
          </span>
          <div className="flex items-center gap-2">
            {currentPage > 1 ? (
              <Link
                href={`/admin/users?page=${currentPage - 1}`}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium"
              >
                Previous
              </Link>
            ) : (
              <span className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed">
                Previous
              </span>
            )}
            {currentPage < totalPages ? (
              <Link
                href={`/admin/users?page=${currentPage + 1}`}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium"
              >
                Next
              </Link>
            ) : (
              <span className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed">
                Next
              </span>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}

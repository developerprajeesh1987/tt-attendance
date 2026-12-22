import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/AdminShell";
import { createPlanAction, updatePlanAction, deletePlanAction } from "@/actions/plans";

export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const plans = await prisma.membershipPlan.findMany({
    orderBy: { id: "asc" },
  });

  return (
    <AdminShell activeTab="plans">
      <h1 className="text-xl font-bold text-slate-800 mb-6">Membership Plans</h1>

      {/* Add New Plan */}
      <form
        action={createPlanAction}
        className="bg-white rounded-xl border border-slate-200 p-5 mb-6 flex flex-wrap items-end gap-3"
      >
        <div className="flex-1 min-w-[220px]">
          <label htmlFor="new-plan-name" className="block text-xs font-medium text-slate-600 mb-1">
            New Plan Name
          </label>
          <input
            id="new-plan-name"
            name="name"
            type="text"
            required
            placeholder="e.g. Weekend only"
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          />
        </div>
        <div className="w-36">
          <label htmlFor="new-plan-type" className="block text-xs font-medium text-slate-600 mb-1">
            Type
          </label>
          <select
            id="new-plan-type"
            name="type"
            defaultValue="MONTHLY"
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          >
            <option value="MONTHLY">Monthly</option>
            <option value="HOURLY">Hourly</option>
          </select>
        </div>
        <button
          type="submit"
          className="bg-[#0B2142] hover:bg-[#143366] text-white font-medium py-2 px-4 rounded-lg text-sm transition"
        >
          Add Plan
        </button>
      </form>

      {/* Existing Plans */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-5">Plan Name</th>
              <th className="py-3 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {plans.map((plan) => (
              <tr key={plan.id}>
                <td className="py-3 px-5" colSpan={2}>
                  <form action={updatePlanAction} className="flex items-center justify-between gap-3">
                    <input type="hidden" name="id" value={plan.id} />
                    <input
                      type="text"
                      name="name"
                      defaultValue={plan.name}
                      required
                      className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-800"
                    />
                    <select
                      name="type"
                      defaultValue={plan.type}
                      className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <option value="MONTHLY">Monthly</option>
                      <option value="HOURLY">Hourly</option>
                    </select>
                    <button
                      type="submit"
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-1.5 px-3.5 rounded-lg text-xs transition"
                    >
                      Save
                    </button>
                    <button
                      type="submit"
                      formAction={deletePlanAction}
                      className="bg-red-50 hover:bg-red-100 text-red-600 font-medium py-1.5 px-3.5 rounded-lg text-xs transition"
                    >
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

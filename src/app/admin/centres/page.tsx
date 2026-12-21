import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/AdminShell";
import {
  createCentreAction,
  updateCentreAction,
  deleteCentreAction,
} from "@/actions/centres";

export const dynamic = "force-dynamic";

export default async function AdminCentresPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const centres = await prisma.centre.findMany({ orderBy: { id: "asc" } });

  return (
    <AdminShell activeTab="centres">
      <h1 className="text-xl font-bold text-slate-800 mb-6">Centres</h1>

      {/* Add Centre */}
      <form
        action={createCentreAction}
        className="bg-white rounded-xl border border-slate-200 p-5 mb-6 flex flex-wrap items-end gap-3"
      >
        <div className="flex-1 min-w-[160px]">
          <label htmlFor="new-centre-name" className="block text-xs font-medium text-slate-600 mb-1">
            Centre Name
          </label>
          <input
            id="new-centre-name"
            name="name"
            type="text"
            required
            placeholder="Centre name"
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          />
        </div>
        <div className="flex-1 min-w-[140px]">
          <label htmlFor="new-centre-location" className="block text-xs font-medium text-slate-600 mb-1">
            Location
          </label>
          <input
            id="new-centre-location"
            name="location"
            type="text"
            placeholder="Location"
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          />
        </div>
        <div className="flex-1 min-w-[180px]">
          <label htmlFor="new-centre-address" className="block text-xs font-medium text-slate-600 mb-1">
            Address
          </label>
          <input
            id="new-centre-address"
            name="address"
            type="text"
            placeholder="Address"
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          />
        </div>
        <div className="w-32">
          <label htmlFor="new-centre-status" className="block text-xs font-medium text-slate-600 mb-1">
            Status
          </label>
          <select
            id="new-centre-status"
            name="status"
            defaultValue="ACTIVE"
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700"
          >
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
        <button
          type="submit"
          className="bg-[#0B2142] hover:bg-[#143366] text-white font-medium py-2 px-4 rounded-lg text-sm transition"
        >
          Add Centre
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-5">Centre Name</th>
              <th className="py-3 px-5">Location</th>
              <th className="py-3 px-5">Address</th>
              <th className="py-3 px-5">Status</th>
              <th className="py-3 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {centres.map((c) => {
              const formId = `edit-centre-${c.id}`;
              return (
                <tr key={c.id}>
                  <td className="py-3 px-5">
                    <input
                      form={formId}
                      type="text"
                      name="name"
                      defaultValue={c.name}
                      required
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm text-slate-800"
                    />
                  </td>
                  <td className="py-3 px-5">
                    <input
                      form={formId}
                      type="text"
                      name="location"
                      defaultValue={c.location || ""}
                      placeholder="-"
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm text-slate-700"
                    />
                  </td>
                  <td className="py-3 px-5">
                    <input
                      form={formId}
                      type="text"
                      name="address"
                      defaultValue={c.address || ""}
                      placeholder="-"
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm text-slate-700"
                    />
                  </td>
                  <td className="py-3 px-5">
                    <select
                      form={formId}
                      name="status"
                      defaultValue={c.status}
                      className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    <form id={formId} action={updateCentreAction} className="inline">
                      <input type="hidden" name="id" value={c.id} />
                      <button
                        type="submit"
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-1.5 px-3 rounded-lg text-xs transition mr-2"
                      >
                        Save
                      </button>
                    </form>
                    <form action={deleteCentreAction} className="inline">
                      <input type="hidden" name="id" value={c.id} />
                      <button
                        type="submit"
                        className="bg-red-50 hover:bg-red-100 text-red-600 font-medium py-1.5 px-3 rounded-lg text-xs transition"
                      >
                        Delete
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

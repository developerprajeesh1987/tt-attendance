import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { createCentreAction } from "@/actions/centres";
import { AdminShell } from "@/components/AdminShell";

export default async function AddCentrePage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  return (
    <AdminShell activeTab="centres">
      <div className="max-w-lg">
        <h1 className="text-xl font-bold text-slate-800 mb-6">Add Centre</h1>

        <form
          action={createCentreAction}
          className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-sm space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Centre Name *
            </label>
            <input
              name="name"
              required
              placeholder="e.g. Main Centre"
              className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Location</label>
            <input
              name="location"
              placeholder="e.g. Trivandrum"
              className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Address</label>
            <textarea
              name="address"
              rows={3}
              placeholder="Full address"
              className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Status</label>
            <select
              name="status"
              defaultValue="ACTIVE"
              className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D63DC]"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className="flex gap-3 pt-3">
            <Link
              href="/admin/centres"
              className="flex-1 text-center bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium py-2.5 rounded-lg text-sm transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="flex-1 bg-[#1D63DC] hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg text-sm transition"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </AdminShell>
  );
}

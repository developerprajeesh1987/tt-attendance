import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminCentresPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const centres = await prisma.centre.findMany({ orderBy: { id: "asc" } });

  return (
    <AdminShell activeTab="centres">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-slate-800">Centres</h1>
        <Link
          href="/admin/centres/new"
          className="inline-flex items-center gap-2 bg-[#1D63DC] hover:bg-blue-700 text-white text-xs font-medium px-4 py-2.5 rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          Add Centre
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-5">Centre Name</th>
              <th className="py-3 px-5">Location</th>
              <th className="py-3 px-5">Address</th>
              <th className="py-3 px-5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {centres.map((c) => (
              <tr key={c.id}>
                <td className="py-3.5 px-5 font-medium text-slate-800">{c.name}</td>
                <td className="py-3.5 px-5 text-slate-600">{c.location || "-"}</td>
                <td className="py-3.5 px-5 text-slate-600">{c.address || "-"}</td>
                <td className="py-3.5 px-5">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      c.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {c.status === "ACTIVE" ? "Active" : "Inactive"}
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

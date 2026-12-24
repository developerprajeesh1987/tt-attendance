import { redirect } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  CalendarCheck,
  User,
  UserCircle,
  LogOut,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getInitials } from "@/lib/format";
import { logoutAction } from "@/actions/auth";
import { LogoIcon } from "@/components/LogoIcon";
import { SidebarFrame } from "@/components/SidebarFrame";
import { ChangePasswordModal } from "@/components/ChangePasswordModal";

export const dynamic = "force-dynamic";

const ROLE_LABELS: Record<string, string> = {
  MEMBER: "Member",
  COACH: "Coach",
  OFFICE_ADMIN: "Office Admin",
  ADMIN: "Admin",
};

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const now = new Date();
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      defaultCentre: true,
      coach: { select: { fullName: true } },
      subscriptions: {
        where: { year: now.getFullYear(), month: now.getMonth() + 1 },
        include: { plan: true },
        take: 1,
      },
    },
  });
  if (!user) redirect("/login");

  const plan = user.subscriptions[0]?.plan;
  const roles = (user.roles.length > 0 ? user.roles : [user.role]).map(
    (r) => ROLE_LABELS[r] ?? r
  );

  const fields: { label: string; value: string }[] = [
    { label: "Email", value: user.email || "—" },
    { label: "Mobile", value: user.mobile || "—" },
    { label: "Role", value: roles.join(", ") },
    { label: "Default Centre", value: user.defaultCentre?.name || "—" },
    { label: "Coach", value: user.coach?.fullName || "—" },
    {
      label: "Current Plan",
      value: plan ? `${plan.name} (${plan.type})` : "—",
    },
    { label: "Member Since", value: user.createdAt.toLocaleDateString() },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC]">
      <SidebarFrame>
        <div className="flex flex-col">
          <div className="hidden md:flex items-center gap-2.5 px-2 py-3 mb-6">
            <LogoIcon className="w-7 h-7 text-white" />
            <span className="font-semibold text-sm">Table Tennis Centre</span>
          </div>
          <nav className="flex flex-col gap-1 text-sm">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg transition"
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </Link>
            <Link
              href="/dashboard/history"
              className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg transition"
            >
              <CalendarCheck className="w-4 h-4" /> My Attendance
            </Link>
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-3 bg-[#1B3B6F] text-white px-3.5 py-2.5 rounded-lg font-medium"
            >
              <UserCircle className="w-4 h-4" /> Profile
            </Link>
            <Link
              href="/"
              className="flex items-center gap-3 text-slate-300 hover:bg-white/5 px-3.5 py-2.5 rounded-lg transition"
            >
              <User className="w-4 h-4" /> Public Board
            </Link>
          </nav>
        </div>
        <form action={logoutAction} className="shrink-0">
          <button
            type="submit"
            className="w-full flex items-center gap-2 md:gap-3 text-slate-300 hover:text-white px-3 py-2 md:px-3.5 md:py-2.5 text-sm transition whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" /> Logout
          </button>
        </form>
      </SidebarFrame>

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-10 max-w-3xl">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Profile</h1>
        <div className="bg-white border border-slate-200/90 rounded-xl p-6">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
            <span className="w-14 h-14 rounded-full bg-[#475569] text-white text-lg font-semibold flex items-center justify-center">
              {getInitials(user.fullName)}
            </span>
            <p className="text-lg font-bold text-slate-800">{user.fullName}</p>
          </div>
          <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-5">
            {fields.map((f) => (
              <div key={f.label}>
                <dt className="text-xs text-slate-500">{f.label}</dt>
                <dd className="text-sm font-medium text-slate-800 mt-0.5 break-words">
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 pt-6 border-t border-slate-100">
            <ChangePasswordModal />
          </div>
        </div>
      </main>
    </div>
  );
}

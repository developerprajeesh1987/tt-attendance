import Link from "next/link";
import { Building2, Users, BarChart3, Radio, LogOut, CreditCard, LayoutDashboard } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { LogoIcon } from "@/components/LogoIcon";

export function AdminShell({
  activeTab,
  children,
}: {
  activeTab: "live" | "centres" | "users" | "plans" | "reports";
  children: React.ReactNode;
}) {
  const navItems = [
    { key: "dashboard", label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { key: "live", label: "Live Attendance", href: "/admin/live", icon: Radio },
    { key: "centres", label: "Centres", href: "/admin/centres", icon: Building2 },
    { key: "users", label: "Users", href: "/admin/users", icon: Users },
    { key: "plans", label: "Membership plans", href: "/admin/plans", icon: CreditCard },
    { key: "reports", label: "Reports", href: "/admin/reports", icon: BarChart3 },
  ] as const;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      {/* Top Bar */}
      <header className="bg-[#0B2142] text-white h-14 px-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <LogoIcon className="w-7 h-7 text-white" />
          <div>
            <span className="font-semibold text-sm">GSK</span>
            <span className="ml-2 text-[11px] bg-white/10 px-2 py-0.5 rounded text-slate-200">
              Admin
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </span>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row min-w-0">
        {/* Left Sidebar / Mobile Nav */}
        <aside className="w-full md:w-56 bg-[#0B2142] text-white flex flex-row md:flex-col justify-between items-center md:items-stretch p-2.5 md:p-4 shrink-0 gap-2 overflow-x-auto">
          <nav className="flex flex-row md:flex-col gap-1 text-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`flex items-center gap-2 md:gap-3 px-3 py-2 md:px-3.5 md:py-2.5 rounded-lg transition whitespace-nowrap ${
                    isActive
                      ? "bg-[#1B3B6F] text-white font-medium"
                      : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <form action={logoutAction} className="shrink-0">
            <button
              type="submit"
              className="w-full flex items-center gap-2 md:gap-3 text-slate-300 hover:text-white px-3 py-2 md:px-3.5 md:py-2.5 text-sm transition whitespace-nowrap"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              Logout
            </button>
          </form>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 overflow-x-auto">{children}</main>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { LogoIcon } from "@/components/LogoIcon";

export function SidebarFrame({
  widthClass = "md:w-60",
  showBrand = true,
  children,
}: {
  widthClass?: string;
  showBrand?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`${widthClass} w-full bg-[#0B2142] text-white shrink-0 flex flex-col`}>
      <div className="md:hidden flex items-center justify-between px-4 py-3">
        {showBrand ? (
          <div className="flex items-center gap-2.5">
            <LogoIcon className="w-6 h-6 text-white" />
            <span className="font-semibold text-sm">Table Tennis Centre</span>
          </div>
        ) : (
          <span className="font-semibold text-sm">Menu</span>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="p-1.5 rounded-lg hover:bg-white/10 transition"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <aside
        onClick={() => setOpen(false)}
        className={`${open ? "flex" : "hidden"} md:flex flex-1 flex-col justify-between p-3 md:p-4 gap-2`}
      >
        {children}
      </aside>
    </div>
  );
}

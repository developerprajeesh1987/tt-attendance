"use client";

import { useEffect, useState } from "react";
import { formatDuration, formatTime } from "@/lib/format";

export interface LiveSessionItem {
  id: number;
  centreId: number;
  centreName: string;
  memberName: string;
  initials: string;
  checkedInAt: string;
  durationMinutes: number;
}

const AVATAR_COLORS = [
  "bg-[#475569]",
  "bg-[#2563EB]",
  "bg-[#0EA5E9]",
  "bg-[#4F46E5]",
  "bg-[#F59E0B]",
  "bg-[#64748B]",
];

export function LiveTable({
  initialSessions,
  centreId,
}: {
  initialSessions: LiveSessionItem[];
  centreId?: number | null;
}) {
  const [sessions, setSessions] = useState<LiveSessionItem[]>(initialSessions);
  const [lastUpdated, setLastUpdated] = useState<string>("just now");

  useEffect(() => {
    let active = true;

    const fetchLive = async () => {
      try {
        const query = centreId ? `?centreId=${centreId}` : "";
        const res = await fetch(`/api/attendance/live${query}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          setSessions(data.sessions);
          setLastUpdated("just now");
        }
      } catch {
        // Ignore transient network errors
      }
    };

    fetchLive();
    const interval = setInterval(fetchLive, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [centreId]);

  return (
    <div>
      <div className="overflow-x-auto border border-slate-200/80 rounded-lg">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8FAFC] text-slate-500 font-medium border-b border-slate-200">
            <tr>
              <th className="py-3.5 px-5">Centre</th>
              <th className="py-3.5 px-5">Member</th>
              <th className="py-3.5 px-5">Checked In At</th>
              <th className="py-3.5 px-5">Duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {sessions.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-slate-400">
                  No members currently checked in.
                </td>
              </tr>
            ) : (
              sessions.map((s, idx) => (
                <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                      <span>{s.centreName}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-full text-white text-xs font-semibold flex items-center justify-center shrink-0 ${
                          AVATAR_COLORS[idx % AVATAR_COLORS.length]
                        }`}
                      >
                        {s.initials}
                      </span>
                      <span className="font-medium text-slate-800">{s.memberName}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 text-slate-600">{formatTime(s.checkedInAt)}</td>
                  <td className="py-3.5 px-5 text-slate-600">{formatDuration(s.durationMinutes)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-emerald-600 font-semibold">Live</span>
        <span>&bull; Updated {lastUpdated}</span>
      </div>
    </div>
  );
}

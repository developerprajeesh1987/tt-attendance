"use client";

import { useState } from "react";
import { LiveTable, LiveSessionItem } from "@/components/LiveTable";

interface CentreItem {
  id: number;
  name: string;
}

export function AdminLiveClient({
  centres,
  initialSessions,
}: {
  centres: CentreItem[];
  initialSessions: LiveSessionItem[];
}) {
  const [selectedCentreId, setSelectedCentreId] = useState<number | null>(null);

  const filteredInitial = selectedCentreId
    ? initialSessions.filter((s) => s.centreId === selectedCentreId)
    : initialSessions;

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-sm">
      <h1 className="text-xl font-bold text-slate-800">Live Attendance</h1>
      <p className="text-xs text-slate-500 mt-1 mb-5">
        Currently checked in members across all centres
      </p>

      {/* Centre Filter Buttons */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => setSelectedCentreId(null)}
          className={`px-4 py-1.5 rounded-md text-xs font-medium border transition ${
            selectedCentreId === null
              ? "bg-[#1D63DC] text-white border-[#1D63DC]"
              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          }`}
        >
          All Centres
        </button>

        {centres.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCentreId(c.id)}
            className={`px-4 py-1.5 rounded-md text-xs font-medium border transition ${
              selectedCentreId === c.id
                ? "bg-[#1D63DC] text-white border-[#1D63DC]"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <LiveTable initialSessions={filteredInitial} centreId={selectedCentreId} />
    </div>
  );
}

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calcDurationMinutes, getInitials } from "@/lib/format";
import { AdminShell } from "@/components/AdminShell";
import { AdminLiveClient } from "@/components/AdminLiveClient";

export const dynamic = "force-dynamic";

export default async function AdminLivePage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const [centres, activeSessions] = await Promise.all([
    prisma.centre.findMany({ where: { status: "ACTIVE" }, orderBy: { id: "asc" } }),
    prisma.attendanceSession.findMany({
      where: { checkedOutAt: null },
      include: { user: true, centre: true },
      orderBy: { checkedInAt: "asc" },
    }),
  ]);

  const initialSessions = activeSessions.map((s) => ({
    id: s.id,
    centreId: s.centreId,
    centreName: s.centre.name,
    memberName: s.user.fullName,
    initials: getInitials(s.user.fullName),
    checkedInAt: s.checkedInAt.toISOString(),
    durationMinutes: calcDurationMinutes(s.checkedInAt),
  }));

  return (
    <AdminShell activeTab="live">
      <AdminLiveClient centres={centres} initialSessions={initialSessions} />
    </AdminShell>
  );
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calcDurationMinutes, getInitials } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const centreIdParam = req.nextUrl.searchParams.get("centreId");
  const centreId = centreIdParam ? Number(centreIdParam) : undefined;

  const activeSessions = await prisma.attendanceSession.findMany({
    where: {
      checkedOutAt: null,
      ...(centreId ? { centreId } : {}),
    },
    include: {
      user: true,
      centre: true,
    },
    orderBy: { checkedInAt: "asc" },
  });

  const sessions = activeSessions.map((s) => ({
    id: s.id,
    centreId: s.centreId,
    centreName: s.centre.name,
    memberName: s.user.fullName,
    initials: getInitials(s.user.fullName),
    checkedInAt: s.checkedInAt.toISOString(),
    durationMinutes: calcDurationMinutes(s.checkedInAt),
  }));

  return NextResponse.json({
    updatedAt: new Date().toISOString(),
    sessions,
  });
}

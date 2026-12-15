import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await prisma.attendanceSession.updateMany({
    where: { checkedOutAt: null },
    data: { checkedOutAt: new Date() },
  });

  return NextResponse.json({
    ok: true,
    closedSessions: result.count,
  });
}

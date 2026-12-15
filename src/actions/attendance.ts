"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function checkInAction(formData: FormData) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const active = await prisma.attendanceSession.findFirst({
    where: { userId: session.userId, checkedOutAt: null },
  });
  if (active) return;

  const rawCentreId = Number(formData.get("centreId"));
  let targetCentreId: number | null =
    Number.isInteger(rawCentreId) && rawCentreId > 0 ? rawCentreId : session.centreId;

  if (targetCentreId) {
    const centreExists = await prisma.centre.findUnique({
      where: { id: targetCentreId },
      select: { id: true },
    });
    if (!centreExists) {
      targetCentreId = null;
    }
  }

  if (!targetCentreId) {
    const firstCentre = await prisma.centre.findFirst({ orderBy: { id: "asc" } });
    targetCentreId = firstCentre?.id || 1;
  }

  await prisma.attendanceSession.create({
    data: {
      userId: session.userId,
      centreId: targetCentreId,
      checkedInAt: new Date(),
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/admin/live");
  revalidatePath("/");
}

export async function checkOutAction() {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const active = await prisma.attendanceSession.findFirst({
    where: { userId: session.userId, checkedOutAt: null },
    orderBy: { checkedInAt: "desc" },
  });

  if (!active) return;

  await prisma.attendanceSession.update({
    where: { id: active.id },
    data: { checkedOutAt: new Date() },
  });

  revalidatePath("/dashboard");
  revalidatePath("/admin/live");
  revalidatePath("/");
}

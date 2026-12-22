"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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

  if (session.role === "MEMBER") {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const existingSubscription = await prisma.monthlySubscription.findUnique({
      where: {
        userId_year_month: {
          userId: session.userId,
          year,
          month,
        },
      },
      include: { plan: true },
    });

    if (!existingSubscription) {
      const planId = Number(formData.get("planId"));
      if (!Number.isInteger(planId) || planId <= 0) {
        throw new Error("Please select your membership plan for this month");
      }

      await prisma.monthlySubscription.create({
        data: {
          userId: session.userId,
          planId,
          year,
          month,
        },
      });
    } else if (existingSubscription.plan.type === "HOURLY") {
      const planId = Number(formData.get("planId"));
      if (Number.isInteger(planId) && planId > 0 && planId !== existingSubscription.planId) {
        await prisma.monthlySubscription.update({
          where: { id: existingSubscription.id },
          data: { planId },
        });
      }
    }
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

export async function checkOutAllTodayAction() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  await prisma.attendanceSession.updateMany({
    where: {
      checkedOutAt: null,
      checkedInAt: { gte: startOfDay },
    },
    data: {
      checkedOutAt: new Date(),
    },
  });

  revalidatePath("/admin/live");
  revalidatePath("/dashboard");
  revalidatePath("/admin/reports");
  revalidatePath("/");
}

export async function updatePlannedNoteAction(formData: FormData) {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Please log in to save your plan." };
  }

  const rawNote = String(formData.get("plannedNote") || "").trim();
  const rawCentreId = Number(formData.get("centreId"));
  const plannedCentreId = rawNote && Number.isFinite(rawCentreId) && rawCentreId > 0 ? rawCentreId : null;

  try {
    await prisma.user.update({
      where: { id: session.userId },
      data: {
        plannedNote: rawNote || null,
        plannedCentreId,
        plannedNoteUpdatedAt: rawNote ? new Date() : null,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/");
    return {
      ok: true,
      message: rawNote ? "Your plan has been saved." : "Your plan has been cleared.",
    };
  } catch {
    return { ok: false, message: "Failed to save your plan. Please try again." };
  }
}

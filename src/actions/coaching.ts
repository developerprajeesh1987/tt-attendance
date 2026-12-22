"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function createCoachingSessionAction(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "COACH" && session.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  const dateRaw = String(formData.get("date") || "").trim();
  const studentId = Number(formData.get("studentId"));
  const centreId = Number(formData.get("centreId"));

  if (!dateRaw || !studentId || !centreId) return;

  const date = new Date(dateRaw);
  if (Number.isNaN(date.getTime())) return;

  await prisma.coachingSession.create({
    data: {
      date,
      coachId: session.userId,
      studentId,
      centreId,
      status: "PENDING_APPROVAL",
    },
  });

  revalidatePath("/dashboard/students");
  revalidatePath("/dashboard");
}

export async function approveCoachingSessionAction(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const id = Number(formData.get("id"));
  if (!id) return;

  const existing = await prisma.coachingSession.findUnique({
    where: { id },
    select: { studentId: true },
  });

  if (!existing || existing.studentId !== session.userId) {
    throw new Error("Unauthorized");
  }

  await prisma.coachingSession.update({
    where: { id },
    data: { status: "COMPLETED" },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/students");
}

"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function createPlanAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const name = String(formData.get("name") || "").trim();
  const type = formData.get("type") === "HOURLY" ? "HOURLY" : "MONTHLY";
  if (!name) return;

  await prisma.membershipPlan.create({
    data: { name, type },
  });

  revalidatePath("/admin/plans");
  revalidatePath("/dashboard");
}

export async function updatePlanAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const id = Number(formData.get("id"));
  const name = String(formData.get("name") || "").trim();
  const type = formData.get("type") === "HOURLY" ? "HOURLY" : "MONTHLY";
  if (!id || !name) return;

  await prisma.membershipPlan.update({
    where: { id },
    data: { name, type },
  });

  revalidatePath("/admin/plans");
  revalidatePath("/dashboard");
  revalidatePath("/admin/reports");
}

export async function deletePlanAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const id = Number(formData.get("id"));
  if (!id) return;

  await prisma.membershipPlan.delete({
    where: { id },
  });

  revalidatePath("/admin/plans");
  revalidatePath("/dashboard");
  revalidatePath("/admin/reports");
}

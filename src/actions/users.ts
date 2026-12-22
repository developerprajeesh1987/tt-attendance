"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function parseRole(raw: FormDataEntryValue | null): Role {
  const val = String(raw || "").toUpperCase();
  if (val === "ADMIN" || val === "COACH" || val === "OFFICE_ADMIN" || val === "MEMBER") {
    return val as Role;
  }
  return Role.MEMBER;
}

export async function createUserAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("email") || "").trim() || null;
  const mobile = String(formData.get("mobile") || "").trim() || null;
  const role = parseRole(formData.get("role"));

  if (!fullName) return;

  const passwordHash = await bcrypt.hash(mobile || "changeme123", 10);

  await prisma.user.create({
    data: {
      fullName,
      email,
      mobile,
      role,
      passwordHash,
    },
  });

  revalidatePath("/admin/users");
  revalidatePath("/admin/reports");
}

export async function updateUserAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const id = Number(formData.get("id"));
  const fullName = String(formData.get("fullName") || "").trim();
  const mobile = String(formData.get("mobile") || "").trim() || null;
  const role = parseRole(formData.get("role"));

  if (!id || !fullName) return;

  await prisma.user.update({
    where: { id },
    data: {
      fullName,
      mobile,
      role,
    },
  });

  revalidatePath("/admin/users");
  revalidatePath("/admin/reports");
  revalidatePath("/admin/live");
  revalidatePath("/");
}

export async function assignCoachAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const userId = Number(formData.get("userId"));
  const rawCoachId = formData.get("coachId");
  const coachId = rawCoachId ? Number(rawCoachId) : null;

  if (!userId) return;

  await prisma.user.update({
    where: { id: userId },
    data: {
      coachId: coachId && Number.isInteger(coachId) && coachId > 0 ? coachId : null,
    },
  });

  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${userId}`);
  if (coachId) {
    revalidatePath(`/admin/users/${coachId}`);
  }
}

export async function deleteUserAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const id = Number(formData.get("id"));
  if (!id || id === session.userId) return;

  await prisma.user.delete({
    where: { id },
  });

  revalidatePath("/admin/users");
  revalidatePath("/admin/reports");
  revalidatePath("/admin/live");
  revalidatePath("/");
}

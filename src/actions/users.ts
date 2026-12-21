"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

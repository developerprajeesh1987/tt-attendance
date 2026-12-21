"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function createCentreAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    throw new Error("Forbidden");
  }

  const name = String(formData.get("name") || "").trim();
  const location = String(formData.get("location") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const status = formData.get("status") === "INACTIVE" ? "INACTIVE" : "ACTIVE";

  if (!name) return;

  await prisma.centre.create({
    data: {
      name,
      location: location || null,
      address: address || null,
      status,
    },
  });

  revalidatePath("/admin/centres");
  revalidatePath("/admin/live");
  revalidatePath("/dashboard");
  revalidatePath("/");
}

export async function updateCentreAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    throw new Error("Forbidden");
  }

  const id = Number(formData.get("id"));
  const name = String(formData.get("name") || "").trim();
  const location = String(formData.get("location") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const status = formData.get("status") === "INACTIVE" ? "INACTIVE" : "ACTIVE";

  if (!id || !name) return;

  await prisma.centre.update({
    where: { id },
    data: {
      name,
      location: location || null,
      address: address || null,
      status,
    },
  });

  revalidatePath("/admin/centres");
  revalidatePath("/admin/live");
  revalidatePath("/dashboard");
  revalidatePath("/");
}

export async function deleteCentreAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    throw new Error("Forbidden");
  }

  const id = Number(formData.get("id"));
  if (!id) return;

  await prisma.centre.delete({
    where: { id },
  });

  revalidatePath("/admin/centres");
  revalidatePath("/admin/live");
  revalidatePath("/dashboard");
  revalidatePath("/");
}

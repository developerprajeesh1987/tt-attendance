"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { COOKIE_NAME, SessionPayload, signSession } from "@/lib/auth";

async function setSessionCookie(payload: SessionPayload, remember = false) {
  const token = await signSession(payload, remember);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24,
  });
}

function formatNameFromEmail(email: string): string {
  const localPart = email.split("@")[0] || "Member";
  const words = localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1));
  return words.length > 0 ? words.join(" ") : "Member";
}

export async function loginAction(prevState: { error?: string } | null, formData: FormData) {
  const identifier = String(formData.get("identifier") || "").trim();
  const password = String(formData.get("password") || "");
  const remember = formData.get("remember") === "on";

  if (!identifier || !password) {
    return { error: "Please enter both email/mobile and password." };
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: { equals: identifier, mode: "insensitive" } },
        { mobile: identifier },
      ],
    },
  });

  if (!user) {
    return { error: "Invalid email/mobile or password." };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return { error: "Invalid email/mobile or password." };
  }

  await setSessionCookie(
    {
      userId: user.id,
      fullName: user.fullName,
      role: user.role,
      centreId: user.defaultCentreId,
    },
    remember
  );

  redirect(user.role === "ADMIN" ? "/admin/live" : "/dashboard");
}

export async function registerAction(prevState: { error?: string } | null, formData: FormData) {
  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { error: "Please enter both email and password." };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please enter a valid email address." };
  }

  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const defaultCentre = await prisma.centre.findFirst({
    where: { status: "ACTIVE" },
    orderBy: { id: "asc" },
  });

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      fullName: fullName || formatNameFromEmail(email),
      email,
      passwordHash,
      role: "MEMBER",
      defaultCentreId: defaultCentre?.id ?? null,
    },
  });

  await setSessionCookie({
    userId: user.id,
    fullName: user.fullName,
    role: user.role,
    centreId: user.defaultCentreId,
  });

  redirect("/dashboard");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  redirect("/login");
}

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "dev-fallback-secret-change-in-production"
);

export const COOKIE_NAME = "tt_session";

export interface SessionPayload {
  userId: number;
  fullName: string;
  role: "MEMBER" | "COACH" | "OFFICE_ADMIN" | "ADMIN";
  centreId: number | null;
}

export async function signSession(payload: SessionPayload, remember = false) {
  const exp = remember ? "30d" : "1d";
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(exp)
    .sign(SECRET);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

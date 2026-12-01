import { cookies } from "next/headers";
import { verifyToken, SESSION_COOKIE } from "./auth";

export async function requireAuth() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}
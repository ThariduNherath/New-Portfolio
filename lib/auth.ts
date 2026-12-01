  import { SignJWT, jwtVerify } from "jose";

  const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
  export const SESSION_COOKIE = "admin_session";

  export async function createToken(email: string) {
    return new SignJWT({ email })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(secret);
  }

  export async function verifyToken(token: string) {
    try {
      const { payload } = await jwtVerify(token, secret);
      return payload;
    } catch {
      return null;
    }
  }
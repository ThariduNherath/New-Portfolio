import { NextResponse } from "next/server";
import { createToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // 🔍 මෙන්න මේ Logs ටික එකතු කරන්න
    console.log("-----------------------------------------");
    console.log("Input Email:   ", `"${email}"`);
    console.log("Expected Email:", `"${process.env.ADMIN_EMAIL}"`);
    console.log("Input Pass:    ", `"${password}"`);
    console.log("Expected Pass: ", `"${process.env.ADMIN_PASSWORD}"`);
    console.log("-----------------------------------------");

    if (
      !process.env.ADMIN_EMAIL ||
      !process.env.ADMIN_PASSWORD ||
      email !== process.env.ADMIN_EMAIL ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const token = await createToken(email);
    const res = NextResponse.json({ ok: true });

    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
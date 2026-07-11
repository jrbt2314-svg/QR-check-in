import { NextResponse } from "next/server";
import { authenticateUser } from "@/lib/services/app-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, otp } = body as { phone?: string; otp?: string };
    const result = await authenticateUser(phone ?? "", otp ?? "");

    const response = NextResponse.json({ ok: true, user: result.user });
    response.cookies.set("auth_token", result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "Authentication failed" },
      { status: 400 },
    );
  }
}

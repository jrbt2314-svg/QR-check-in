import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import jwt from "jsonwebtoken";
import { readStore, writeStore, type User } from "@/lib/data-store";
import { verifyOtpForPhone, consumeOtpPayload } from "@/lib/otp-store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const phone = String(body.phone || "").trim();
    const otp = String(body.otp || "").trim();
    const name = String(body.name || "").trim();

    if (!/^\d{10}$/.test(phone) || !name) {
      return NextResponse.json({ ok: false, message: "Please enter a valid name and phone number" }, { status: 400 });
    }

    if (!verifyOtpForPhone(phone, otp)) {
      return NextResponse.json({ ok: false, message: "Invalid or expired OTP" }, { status: 400 });
    }

    const data = await readStore();
    const existing = data.users.find((entry) => entry.phone === phone);
    if (existing) {
      return NextResponse.json({ ok: true, user: existing, message: "Account already exists" });
    }

    const role = consumeOtpPayload(phone)?.role === "ADMIN" ? "ADMIN" : "USER";
    const user: User = {
      id: `usr-${randomUUID().slice(0, 8)}`,
      name,
      phone,
      role,
      status: "active",
      createdAt: new Date().toISOString(),
    };

    data.users.push(user);
    data.auditLogs.push({
      id: `log-${randomUUID().slice(0, 8)}`,
      user: name,
      action: "Signup",
      details: "Created account via OTP",
      createdAt: new Date().toISOString(),
      browser: "Chrome",
      device: "Desktop",
      ipAddress: "127.0.0.1",
    });
    await writeStore(data);

    const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET || "dev-jwt-secret", {
      expiresIn: "7d",
    });
    const response = NextResponse.json({ ok: true, user });
    response.cookies.set("auth_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json({ ok: false, message: "Unable to create account" }, { status: 400 });
  }
}

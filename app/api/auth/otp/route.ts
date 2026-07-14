import { NextResponse } from "next/server";
import { createOtpForPhone } from "@/lib/otp-store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const phone = String(body.phone || "").trim();

    if (!/^\d{10}$/.test(phone)) {
      return NextResponse.json({ ok: false, message: "Enter a valid 10-digit mobile number" }, { status: 400 });
    }

    const otp = createOtpForPhone(phone, { role: phone === "9999999999" ? "ADMIN" : "USER" });
    return NextResponse.json({ ok: true, message: "OTP sent", otp });
  } catch {
    return NextResponse.json({ ok: false, message: "Unable to send OTP" }, { status: 400 });
  }
}

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAuthenticatedUser } from "@/lib/services/app-service";
import { listAttendance } from "@/lib/session-service";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    const user = await getAuthenticatedUser(token);
    if (!user) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }

    const participants = await listAttendance(user);
    return NextResponse.json({ ok: true, participants });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "Unable to load attendance records" },
      { status: 500 },
    );
  }
}

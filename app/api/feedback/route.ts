import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAuthenticatedUser } from "@/lib/services/app-service";
import { listFeedback } from "@/lib/session-service";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const user = await getAuthenticatedUser(token);
  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const feedback = await listFeedback(user);
  return NextResponse.json({ ok: true, feedback });
}

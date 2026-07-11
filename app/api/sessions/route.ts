import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSessionService } from "@/lib/session-service";
import { getAuthenticatedUser, listSessions } from "@/lib/services/app-service";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const user = await getAuthenticatedUser(token);
  const sessions = await listSessions(user);
  return NextResponse.json({ sessions });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const user = await getAuthenticatedUser(token);
  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = await createSessionService({
    title: body.title,
    description: body.description,
    venue: body.venue,
    date: body.date,
    time: body.time,
    category: body.category,
    maxParticipants: Number(body.maxParticipants ?? 100),
    hostId: user.id,
    hostName: user.name,
    startsAt: body.startsAt,
    endsAt: body.endsAt,
    expiresAt: body.expiresAt,
  });

  return NextResponse.json({ ok: true, ...result });
}

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { deleteSession, getAuthenticatedUser } from "@/lib/services/app-service";
import { getSessionById, regenerateSessionToken } from "@/lib/session-service";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSessionById(id);
  if (!session) {
    return NextResponse.json({ ok: false, message: "Session not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, session });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const user = await getAuthenticatedUser(token);
  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const session = await getSessionById(id);
  if (!session) {
    return NextResponse.json({ ok: false, message: "Session not found" }, { status: 404 });
  }

  if (user.role !== "ADMIN" && session.hostId !== user.id) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  if (body.action !== "regenerate") {
    return NextResponse.json({ ok: false, message: "Unsupported action" }, { status: 400 });
  }

  const updatedSession = await regenerateSessionToken(id);
  return NextResponse.json({ ok: true, session: updatedSession });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const user = await getAuthenticatedUser(token);
  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const session = await getSessionById(id);
  if (!session) {
    return NextResponse.json({ ok: false, message: "Session not found" }, { status: 404 });
  }

  if (user.role !== "ADMIN" && session.hostId !== user.id) {
    return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
  }

  await deleteSession(id, user);
  return NextResponse.json({ ok: true });
}

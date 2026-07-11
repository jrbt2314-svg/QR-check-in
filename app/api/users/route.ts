import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createUser, getAuthenticatedUser, listUsers } from "@/lib/services/app-service";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const user = await getAuthenticatedUser(token);
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  const users = await listUsers();
  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const actor = await getAuthenticatedUser(token);
  if (!actor || actor.role !== "ADMIN") {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const user = await createUser(
    {
      name: body.name,
      phone: body.phone,
      role: body.role,
      status: body.status,
    },
    actor,
  );
  return NextResponse.json({ ok: true, user });
}

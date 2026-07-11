import { NextResponse } from "next/server";
import { recordScanEvent, getSessionByTokenForJoin, recordSessionFeedback } from "@/lib/session-service";

function getClientMetadata(request: Request) {
  const userAgent = request.headers.get("user-agent") || "unknown";
  const ipAddress = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "127.0.0.1";
  const browser = userAgent.split(" ")[0];
  const device = userAgent.includes("Mobile") ? "Mobile" : "Desktop";
  return { userAgent, ipAddress, browser, device };
}

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const session = await getSessionByTokenForJoin(token);
    if (!session) {
      return NextResponse.json({ ok: false, message: "Session not found" }, { status: 404 });
    }

    const now = new Date();
    const expiresAt = session.expiresAt ? new Date(session.expiresAt) : null;
    if (expiresAt && now > expiresAt) {
      await recordScanEvent({ sessionId: session.id, eventType: "FAILED", ...getClientMetadata(request) });
      return NextResponse.json({ ok: false, message: "Session expired" }, { status: 410 });
    }

    if (session.status !== "active") {
      await recordScanEvent({ sessionId: session.id, eventType: "FAILED", ...getClientMetadata(request) });
      return NextResponse.json({ ok: false, message: "Session is not active" }, { status: 410 });
    }

    await recordScanEvent({ sessionId: session.id, eventType: "SCAN", ...getClientMetadata(request) });
    return NextResponse.json({ ok: true, session });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: error instanceof Error ? error.message : "Unable to load session",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const body = await request.json();
    const session = await getSessionByTokenForJoin(token);

    if (!session) {
      return NextResponse.json({ ok: false, message: "Session not found" }, { status: 404 });
    }

    const now = new Date();
    const expiresAt = session.expiresAt ? new Date(session.expiresAt) : null;
    if (expiresAt && now > expiresAt) {
      return NextResponse.json({ ok: false, message: "Session expired" }, { status: 410 });
    }

    if (session.status !== "active") {
      return NextResponse.json({ ok: false, message: "Session is not active" }, { status: 410 });
    }

    const feedback = await recordSessionFeedback({
      joinToken: token,
      email: body.email,
      username: body.username,
      registerNumber: body.registerNumber,
      department: body.department,
      academicYear: body.academicYear,
      participantRole: body.participantRole,
      overallRating: body.overallRating,
      contentRelevance: body.contentRelevance,
      followUpInterest: body.followUpInterest,
      recommend: body.recommend,
      difficultyLevel: body.difficultyLevel,
      favoritePart: body.favoritePart,
      suggestions: body.suggestions,
      npsScore: body.npsScore,
      qrExperience: body.qrExperience,
      certificateExperience: body.certificateExperience,
      learningOutcomes: body.learningOutcomes,
      selectedTopics: body.selectedTopics || [],
      futureInterests: body.futureInterests || [],
      preferredSessionMode: body.preferredSessionMode,
      preferredTime: body.preferredTime,
      preferredLanguage: body.preferredLanguage,
      notificationPreference: body.notificationPreference,
      comments: body.comments,
    });

    await recordScanEvent({
      sessionId: session.id,
      eventType: "SCAN",
      ...getClientMetadata(request),
    });

    return NextResponse.json({ ok: true, feedback });
  } catch (error) {
    // log the error server-side for debugging (temporary)
    // eslint-disable-next-line no-console
    console.error(error instanceof Error ? error.stack || error.message : error);
    if (error instanceof Error && error.message.includes("Duplicate")) {
      const { token } = await params;
      const session = await getSessionByTokenForJoin(token);
      if (session) {
        await recordScanEvent({
          sessionId: session.id,
          eventType: "DUPLICATE",
          ...getClientMetadata(request),
        });
      }
    }

    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "Registration failed" },
      { status: 400 },
    );
  }
}

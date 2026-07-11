import { randomUUID } from "crypto";
import QRCode from "qrcode";
import { broadcastEvent } from "@/lib/event-bus";
import { readStore, writeStore, type FeedbackEntry, type Participant, type ScanEvent, type Session } from "@/lib/data-store";

function makeSessionId() {
  return `ses-${randomUUID().slice(0, 8)}`;
}

function makeJoinToken() {
  return `evt-${randomUUID().slice(0, 6).toUpperCase()}`;
}

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

function normalizeSession(session: Session) {
  return {
    id: session.id,
    sessionId: session.sessionId || session.id,
    joinToken: session.joinToken,
    joinUrl: session.joinUrl || `http://localhost:3000/join/${session.joinToken}`,
    qrUrl: session.qrUrl || session.qrCode || "",
    title: session.title,
    description: session.description,
    status: session.status,
    createdAt: session.createdAt,
    hostId: session.hostId,
    hostName: session.hostName,
    venue: session.venue,
    date: session.date,
    time: session.time,
    category: session.category,
    maxParticipants: session.maxParticipants,
    expiresAt: session.expiresAt,
    scanCount: session.scanCount || 0,
    successfulJoins: session.successfulJoins || 0,
    failedScans: session.failedScans || 0,
    duplicateScans: session.duplicateScans || 0,
    lastScannedAt: session.lastScannedAt,
  };
}

export interface CreateSessionResult {
  session: {
    id: string;
    sessionId: string;
    joinToken: string;
    joinUrl: string;
    qrUrl: string;
    title: string;
    description: string;
    status: string;
    createdAt: string;
  };
  joinUrl: string;
  qrDataUrl: string;
}

export async function createSessionService(input: {
  title: string;
  description: string;
  venue: string;
  date: string;
  time: string;
  category: string;
  maxParticipants: number;
  hostId: string;
  hostName: string;
  startsAt?: string;
  endsAt?: string;
  expiresAt?: string;
}): Promise<CreateSessionResult> {
  const title = input.title?.trim();
  if (!title) {
    throw new Error("Title is required");
  }

  const joinToken = makeJoinToken();
  const joinUrl = `${getBaseUrl()}/join/${joinToken}`;
  const qrDataUrl = await QRCode.toDataURL(joinUrl);
  const store = await readStore();
  const session: Session = {
    id: makeSessionId(),
    sessionId: makeSessionId(),
    joinToken,
    joinUrl,
    qrUrl: qrDataUrl,
    title,
    description: input.description?.trim() || "",
    hostId: input.hostId,
    hostName: input.hostName,
    venue: input.venue?.trim() || "",
    date: input.date,
    time: input.time,
    category: input.category?.trim() || "",
    maxParticipants: Number(input.maxParticipants || 100),
    status: "active",
    createdAt: new Date().toISOString(),
    scanCount: 0,
    successfulJoins: 0,
    failedScans: 0,
    duplicateScans: 0,
    expiresAt: input.expiresAt || new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
  };

  store.sessions.push(session);
  await writeStore(store);

  return { session: normalizeSession(session) as CreateSessionResult["session"], joinUrl, qrDataUrl };
}

export async function getSessionByTokenForJoin(token: string) {
  const store = await readStore();
  const session = store.sessions.find((entry) => entry.joinToken === token);
  if (!session) return null;

  const participants = store.participants
    .filter((entry) => entry.sessionId === session.id)
    .sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime());

  return {
    ...normalizeSession(session),
    host: { id: session.hostId, name: session.hostName },
    participants,
    googleFormUrl: store.settings.googleFormUrl || "",
  };
}

export async function getSessionById(sessionId: string) {
  const store = await readStore();
  const session = store.sessions.find((entry) => entry.id === sessionId);
  if (!session) return null;

  return {
    ...normalizeSession(session),
    host: { id: session.hostId, name: session.hostName },
  };
}

export async function listAttendance(user?: { id?: string | null; role?: string | null }) {
  const store = await readStore();
  const participants = store.participants
    .slice()
    .sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime());

  return participants
    .filter((participant) => {
      if (user?.role === "ADMIN") return true;
      const session = store.sessions.find((entry) => entry.id === participant.sessionId);
      return Boolean(session && session.hostId === user?.id);
    })
    .map((participant) => {
      const session = store.sessions.find((entry) => entry.id === participant.sessionId);
      return {
        ...participant,
        session: session ? { id: session.id, title: session.title, hostName: session.hostName } : null,
      };
    });
}

export async function listScanEvents(user?: { id?: string | null; role?: string | null }) {
  const store = await readStore();
  return store.scanEvents
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .filter((event) => {
      if (user?.role === "ADMIN") return true;
      const session = store.sessions.find((entry) => entry.id === event.sessionId);
      return Boolean(session && session.hostId === user?.id);
    })
    .map((event) => {
      const session = store.sessions.find((entry) => entry.id === event.sessionId);
      return {
        ...event,
        session: session ? { id: session.id, title: session.title, hostName: session.hostName } : null,
      };
    });
}

export interface SessionFeedbackInput {
  joinToken: string;
  email?: string;
  username?: string;
  registerNumber?: string;
  department?: string;
  academicYear?: string;
  participantRole?: string;
  overallRating: string;
  contentRelevance: string;
  followUpInterest: string;
  recommend: string;
  difficultyLevel?: string;
  favoritePart?: string;
  suggestions?: string;
  npsScore?: string;
  qrExperience?: string;
  certificateExperience?: string;
  learningOutcomes?: string;
  selectedTopics?: string[];
  futureInterests: string[];
  preferredSessionMode?: string;
  preferredTime?: string;
  preferredLanguage?: string;
  notificationPreference?: string;
  comments?: string;
}

export async function registerParticipant(input: {
  sessionId: string;
  name: string;
  email?: string;
  phone: string;
  registerNumber: string;
  college: string;
  department: string;
  year?: string;
}) {
  const store = await readStore();
  const existing = store.participants.find((entry) => entry.sessionId === input.sessionId && (entry.phone === input.phone || entry.registerNumber === input.registerNumber));

  if (existing) {
    throw new Error("Duplicate registration detected by mobile number or register number.");
  }

  const participant: Participant = {
    id: `p-${randomUUID().slice(0, 8)}`,
    sessionId: input.sessionId,
    name: input.name,
    email: input.email || "",
    phone: input.phone,
    registerNumber: input.registerNumber,
    college: input.college,
    department: input.department,
    year: input.year || "",
    joinedAt: new Date().toISOString(),
  };

  const session = store.sessions.find((entry) => entry.id === input.sessionId);
  if (session) {
    session.successfulJoins = (session.successfulJoins || 0) + 1;
    session.lastScannedAt = new Date().toISOString();
  }

  store.participants.push(participant);
  await writeStore(store);
  await broadcastEvent("attendance-update", await buildAttendanceSummary());

  return participant;
}

export async function recordSessionFeedback(input: SessionFeedbackInput) {
  const store = await readStore();
  if (!Array.isArray((store as any).feedback)) {
    (store as any).feedback = [];
  }
  const session = store.sessions.find((entry) => entry.joinToken === input.joinToken);
  if (!session) {
    throw new Error("Session not found");
  }

  const existingFeedback = store.feedback.find(
    (entry) =>
      entry.sessionId === session.id &&
      ((input.email && entry.email === input.email) || (input.registerNumber && entry.registerNumber === input.registerNumber)),
  );

  if (existingFeedback) {
    throw new Error("You have already submitted feedback for this session.");
  }

  const feedback: FeedbackEntry = {
    id: `fb-${randomUUID().slice(0, 8)}`,
    sessionId: session.id,
    joinToken: input.joinToken,
    email: input.email || "",
    username: input.username || "",
    registerNumber: input.registerNumber || "",
    department: input.department || "",
    academicYear: input.academicYear || "",
    participantRole: input.participantRole || "",
    overallRating: input.overallRating,
    contentRelevance: input.contentRelevance,
    followUpInterest: input.followUpInterest,
    recommend: input.recommend,
    difficultyLevel: input.difficultyLevel || "",
    favoritePart: input.favoritePart || "",
    suggestions: input.suggestions || "",
    npsScore: input.npsScore || "",
    qrExperience: input.qrExperience || "",
    certificateExperience: input.certificateExperience || "",
    learningOutcomes: input.learningOutcomes || "",
    selectedTopics: input.selectedTopics || [],
    futureInterests: input.futureInterests || [],
    preferredSessionMode: input.preferredSessionMode || "",
    preferredTime: input.preferredTime || "",
    preferredLanguage: input.preferredLanguage || "",
    notificationPreference: input.notificationPreference || "",
    comments: input.comments || "",
    createdAt: new Date().toISOString(),
  };

  store.feedback.push(feedback);
  await writeStore(store);
  return feedback;
}

export async function listFeedback(user?: { id?: string | null; role?: string | null } | null) {
  const store = await readStore();
  const visibleSessionIds = new Set(
    (user?.role === "ADMIN"
      ? store.sessions
      : store.sessions.filter((entry) => entry.hostId === user?.id)
    ).map((entry) => entry.id),
  );

  return store.feedback
    .filter((entry) => visibleSessionIds.has(entry.sessionId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export interface RecordScanEventInput {
  sessionId: string;
  eventType: "SCAN" | "JOIN" | "FAILED" | "DUPLICATE";
  ipAddress?: string;
  browser?: string;
  device?: string;
  userAgent?: string;
}

export async function recordScanEvent(input: RecordScanEventInput) {
  const store = await readStore();
  const scanEvent: ScanEvent = {
    id: `scan-${randomUUID().slice(0, 8)}`,
    sessionId: input.sessionId,
    eventType: input.eventType,
    createdAt: new Date().toISOString(),
    ipAddress: input.ipAddress,
    browser: input.browser,
    device: input.device,
    userAgent: input.userAgent,
  };

  const session = store.sessions.find((entry) => entry.id === input.sessionId);
  if (session) {
    session.scanCount = (session.scanCount || 0) + 1;
    session.lastScannedAt = new Date().toISOString();
    if (input.eventType === "FAILED") session.failedScans = (session.failedScans || 0) + 1;
    if (input.eventType === "DUPLICATE") session.duplicateScans = (session.duplicateScans || 0) + 1;
    if (input.eventType === "JOIN") session.successfulJoins = (session.successfulJoins || 0) + 1;
  }

  store.scanEvents.push(scanEvent);
  await writeStore(store);
  await broadcastEvent("attendance-update", await buildAttendanceSummary());
}

export async function buildAttendanceSummary() {
  const store = await readStore();
  const sessions = store.sessions.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const recentParticipants = store.participants.slice().sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime()).slice(0, 5);
  const totalCapacity = sessions.reduce<number>((sum, session) => sum + (session.maxParticipants ?? 0), 0);
  const totalJoins = store.participants.length;
  const attendancePercentage = totalCapacity > 0 ? Math.round((totalJoins / totalCapacity) * 100) : 0;

  return {
    totalScans: sessions.reduce((sum, session) => sum + (session.scanCount || 0), 0),
    successfulJoins: totalJoins,
    failedScans: sessions.reduce((sum, session) => sum + (session.failedScans || 0), 0),
    duplicateScans: sessions.reduce((sum, session) => sum + (session.duplicateScans || 0), 0),
    lastScannedAt: sessions[0]?.lastScannedAt ?? null,
    attendancePercentage,
    sessions: sessions.slice(0, 5),
    recentParticipants,
  };
}

export async function regenerateSessionToken(sessionId: string) {
  const newJoinToken = makeJoinToken();
  const joinUrl = `${getBaseUrl()}/join/${newJoinToken}`;
  const qrDataUrl = await QRCode.toDataURL(joinUrl);
  const store = await readStore();
  const session = store.sessions.find((entry) => entry.id === sessionId);

  if (!session) {
    throw new Error("Session not found");
  }

  session.joinToken = newJoinToken;
  session.joinUrl = joinUrl;
  session.qrUrl = qrDataUrl;
  await writeStore(store);

  return {
    id: session.id,
    joinToken: session.joinToken,
    joinUrl: session.joinUrl,
    qrUrl: session.qrUrl,
  };
}

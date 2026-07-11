import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { readStore, writeStore, type Session, type User, type UserRole, type UserStatus, type AppSettings } from "@/lib/data-store";

const JWT_SECRET = process.env.JWT_SECRET || "dev-jwt-secret";

function normalizePhone(phone: string) {
  return (phone || "").trim();
}

function normalizeSession(session: Session) {
  return {
    id: session.id,
    sessionId: session.sessionId || session.id,
    joinToken: session.joinToken,
    joinUrl: session.joinUrl || `http://localhost:3000/join/${session.joinToken}`,
    qrUrl: session.qrUrl || session.qrCode || "",
    title: session.title,
    description: session.description || "",
    hostId: session.hostId,
    hostName: session.hostName || "Host",
    venue: session.venue || "",
    date: session.date || "",
    time: session.time || "",
    category: session.category || "",
    maxParticipants: Number(session.maxParticipants || 100),
    status: session.status || "active",
    scanCount: Number(session.scanCount || 0),
    successfulJoins: Number(session.successfulJoins || 0),
    failedScans: Number(session.failedScans || 0),
    duplicateScans: Number(session.duplicateScans || 0),
    lastScannedAt: session.lastScannedAt || null,
    createdAt: session.createdAt,
    startsAt: session.startsAt,
    endsAt: session.endsAt,
    expiresAt: session.expiresAt,
  };
}

function normalizeUser(user: User) {
  return {
    ...user,
    createdAt: user.createdAt,
  };
}

function createAuditEntry(userName: string, action: string, details: string) {
  return {
    id: `log-${randomUUID()}`,
    user: userName,
    action,
    details,
    createdAt: new Date().toISOString(),
    browser: "Chrome",
    device: "Desktop",
    ipAddress: "127.0.0.1",
  };
}

export async function authenticateUser(phone: string, otp: string) {
  const normalizedPhone = normalizePhone(phone);
  if (!/^\d{10}$/.test(normalizedPhone) || otp !== "123456") {
    throw new Error("Invalid mobile number or OTP");
  }

  const store = await readStore();
  let user = store.users.find((entry) => entry.phone === normalizedPhone);

  if (!user) {
    user = {
      id: `usr-${randomUUID().slice(0, 8)}`,
      name: `Guest ${normalizedPhone.slice(-4)}`,
      phone: normalizedPhone,
      role: normalizedPhone === "9999999999" ? "ADMIN" : "USER",
      status: "active",
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);
  }

  const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: "7d",
  });

  store.auditLogs.push(createAuditEntry(user.name, "Login", "Authenticated via OTP"));
  await writeStore(store);

  return { user: normalizeUser(user), token };
}

export async function getAuthenticatedUser(token: string | undefined) {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string; role: string };
    const store = await readStore();
    const user = store.users.find((entry) => entry.id === payload.sub);
    if (!user) return null;
    return normalizeUser(user);
  } catch {
    return null;
  }
}

export async function listSessions(user?: { role?: string | null; id?: string | null } | null) {
  const store = await readStore();
  const sessions = (user?.role === "ADMIN"
    ? store.sessions
    : store.sessions.filter((entry) => entry.hostId === user?.id))
    .map(normalizeSession)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return sessions;
}

export async function createSession(input: { title: string; description: string; venue: string; date: string; time: string; category: string; maxParticipants: number; hostId: string; hostName: string }) {
  const store = await readStore();
  const session: Session = {
    id: `ses-${randomUUID().slice(0, 8)}`,
    sessionId: `ses-${randomUUID().slice(0, 8)}`,
    joinToken: `evt-${randomUUID().slice(0, 6).toUpperCase()}`,
    joinUrl: `http://localhost:3000/join/${randomUUID().slice(0, 6).toUpperCase()}`,
    qrUrl: "",
    title: input.title,
    description: input.description,
    hostId: input.hostId,
    hostName: input.hostName,
    venue: input.venue,
    date: input.date,
    time: input.time,
    category: input.category,
    maxParticipants: Number(input.maxParticipants || 100),
    status: "active",
    createdAt: new Date().toISOString(),
    scanCount: 0,
    successfulJoins: 0,
    failedScans: 0,
    duplicateScans: 0,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
  };
  store.sessions.push(session);
  await writeStore(store);
  return normalizeSession(session);
}

export async function updateSession(sessionId: string, updates: Record<string, unknown>, user: { name: string }) {
  const store = await readStore();
  const index = store.sessions.findIndex((entry) => entry.id === sessionId);
  if (index < 0) throw new Error("Session not found");
  const existing = store.sessions[index];
  store.sessions[index] = { ...existing, ...updates } as Session;
  store.auditLogs.push(createAuditEntry(user.name, "Session Updated", `Updated ${existing.title}`));
  await writeStore(store);
  return normalizeSession(store.sessions[index]);
}

export async function deleteSession(sessionId: string, user: { name: string }) {
  const store = await readStore();
  const session = store.sessions.find((entry) => entry.id === sessionId);
  if (!session) return;
  store.sessions = store.sessions.filter((entry) => entry.id !== sessionId);
  store.auditLogs.push(createAuditEntry(user.name, "Session Deleted", `Deleted session ${sessionId}`));
  await writeStore(store);
}

export async function getSessionByToken(token: string) {
  const store = await readStore();
  const session = store.sessions.find((entry) => entry.joinToken === token);
  return session ? normalizeSession(session) : null;
}

export async function registerParticipant(input: { sessionId: string; name: string; email: string; phone: string; registerNumber?: string; college: string; department: string; year: string; company?: string; designation?: string }) {
  const store = await readStore();
  const existing = store.participants.find((entry) => entry.sessionId === input.sessionId && (entry.phone === input.phone || entry.registerNumber === input.registerNumber));
  if (existing) {
    throw new Error("You have already joined this session");
  }

  const participant = {
    id: `p-${randomUUID().slice(0, 8)}`,
    sessionId: input.sessionId,
    name: input.name,
    email: input.email,
    phone: input.phone,
    registerNumber: input.registerNumber || "",
    college: input.college,
    department: input.department,
    year: input.year,
    company: input.company || "",
    designation: input.designation || "",
    joinedAt: new Date().toISOString(),
  };

  store.participants.push(participant);
  store.auditLogs.push(createAuditEntry(input.name, "Attendance Registered", `Joined ${input.sessionId}`));
  await writeStore(store);
  return participant;
}

export async function listParticipants(sessionId?: string) {
  const store = await readStore();
  const participants = sessionId ? store.participants.filter((entry) => entry.sessionId === sessionId) : store.participants;
  return participants.sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime());
}

export async function listUsers() {
  const store = await readStore();
  return store.users.map(normalizeUser).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createUser(input: { name: string; phone: string; role?: string; status?: string }, actor: { name: string }) {
  const store = await readStore();
  const user: User = {
    id: `usr-${randomUUID().slice(0, 8)}`,
    name: input.name,
    phone: input.phone,
    role: (input.role as UserRole) || "USER",
    status: (input.status as UserStatus) || "active",
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  store.auditLogs.push(createAuditEntry(actor.name, "User Created", `Created ${user.name}`));
  await writeStore(store);
  return normalizeUser(user);
}

export async function updateUser(userId: string, updates: Record<string, unknown>, actor: { name: string }) {
  const store = await readStore();
  const index = store.users.findIndex((entry) => entry.id === userId);
  if (index < 0) throw new Error("User not found");
  const existing = store.users[index];
  store.users[index] = { ...existing, ...updates } as User;
  store.auditLogs.push(createAuditEntry(actor.name, "User Updated", `Updated ${existing.name}`));
  await writeStore(store);
  return normalizeUser(store.users[index]);
}

export async function getSettings() {
  const store = await readStore();
  return store.settings;
}

export async function updateSettings(updates: Record<string, unknown>, actor: { name: string }) {
  const store = await readStore();
  store.settings = { ...store.settings, ...updates } as AppSettings;
  store.auditLogs.push(createAuditEntry(actor.name, "Settings Updated", "Updated configuration"));
  await writeStore(store);
  return store.settings;
}

export async function listAuditLogs() {
  const store = await readStore();
  return store.auditLogs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function getAnalytics(user?: { role?: string | null; id?: string | null }) {
  const store = await readStore();
  const sessions = store.sessions.map(normalizeSession).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const participants = store.participants.sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime());
  const totalUsers = store.users.length;
  const totalSessions = sessions.length;
  const activeSessions = sessions.filter((entry) => entry.status === "active").length;
  const totalAttendance = participants.length;
  const totalScans = sessions.reduce((sum, entry) => sum + Number(entry.scanCount || 0), 0);
  const successfulJoins = sessions.reduce((sum, entry) => sum + Number(entry.successfulJoins || 0), 0);
  const failedScans = sessions.reduce((sum, entry) => sum + Number(entry.failedScans || 0), 0);
  const duplicateScans = sessions.reduce((sum, entry) => sum + Number(entry.duplicateScans || 0), 0);
  const lastScannedAt = sessions.find((entry) => entry.lastScannedAt)?.lastScannedAt ?? null;

  return {
    totalUsers,
    totalSessions,
    activeSessions,
    totalAttendance,
    totalScans,
    successfulJoins,
    failedScans,
    duplicateScans,
    lastScannedAt,
    todaysRegistrations: 0,
    recentSessions: sessions.slice(0, 4),
    recentParticipants: participants.slice(0, 4),
    chartSeries: [
      { name: "Mon", users: 2, sessions: 1, attendance: 8 },
      { name: "Tue", users: 3, sessions: 2, attendance: 11 },
      { name: "Wed", users: 4, sessions: 3, attendance: 14 },
      { name: "Thu", users: 5, sessions: 4, attendance: 17 },
      { name: "Fri", users: 6, sessions: 5, attendance: 24 },
    ],
  };
}

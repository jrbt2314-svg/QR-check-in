import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";

export type UserRole = "USER" | "ADMIN";
export type SessionStatus = "active" | "closed" | "archived";
export type UserStatus = "active" | "inactive";

export interface User {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export interface Session {
  id: string;
  title: string;
  description: string;
  venue: string;
  date: string;
  time: string;
  category: string;
  maxParticipants: number;
  hostId: string;
  hostName: string;
  joinToken: string;
  joinUrl?: string;
  qrUrl?: string;
  qrCode?: string;
  sessionId?: string;
  status: SessionStatus;
  createdAt: string;
  scanCount?: number;
  successfulJoins?: number;
  failedScans?: number;
  duplicateScans?: number;
  lastScannedAt?: string;
  startsAt?: string;
  endsAt?: string;
  expiresAt?: string;
}

export interface Participant {
  id: string;
  sessionId: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  year: string;
  company?: string;
  designation?: string;
  registerNumber?: string;
  joinedAt: string;
}

export interface ScanEvent {
  id: string;
  sessionId: string;
  eventType: "SCAN" | "JOIN" | "FAILED" | "DUPLICATE";
  createdAt: string;
  ipAddress?: string;
  browser?: string;
  device?: string;
  userAgent?: string;
}

export interface FeedbackEntry {
  id: string;
  sessionId: string;
  joinToken: string;
  email: string;
  username: string;
  registerNumber: string;
  department: string;
  academicYear: string;
  participantRole: string;
  overallRating: string;
  contentRelevance: string;
  followUpInterest: string;
  recommend: string;
  difficultyLevel: string;
  favoritePart: string;
  suggestions: string;
  npsScore: string;
  qrExperience: string;
  certificateExperience: string;
  learningOutcomes: string;
  selectedTopics: string[];
  futureInterests: string[];
  preferredSessionMode: string;
  preferredTime: string;
  preferredLanguage: string;
  notificationPreference: string;
  comments: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  details: string;
  createdAt: string;
  browser: string;
  device: string;
  ipAddress: string;
}

export interface AppSettings {
  appName: string;
  organization: string;
  theme: string;
  language: string;
  timezone: string;
  dateFormat: string;
  maintenanceMode: boolean;
  otpEnabled: boolean;
  jwtExpiryMinutes: number;
  googleFormUrl?: string;
}

export interface AppData {
  users: User[];
  sessions: Session[];
  participants: Participant[];
  scanEvents: ScanEvent[];
  feedback: FeedbackEntry[];
  auditLogs: AuditLog[];
  settings: AppSettings;
}

const dataPath = path.join(process.cwd(), "lib", "data", "app-data.json");

const defaultData: AppData = {
  users: [
    {
      id: "usr-admin",
      name: "Ava Chen",
      phone: "9999999999",
      role: "ADMIN",
      status: "active",
      createdAt: "2026-01-02T09:15:00.000Z",
    },
    {
      id: "usr-1",
      name: "Jordan Lee",
      phone: "9876543210",
      role: "USER",
      status: "active",
      createdAt: "2026-01-10T08:00:00.000Z",
    },
  ],
  sessions: [
    {
      id: "ses-1",
      title: "Executive Innovation Sprint",
      description: "Leadership workshop for growth strategy",
      venue: "North Hall, Tower A",
      date: "2026-07-15",
      time: "10:00",
      category: "Leadership",
      maxParticipants: 250,
      hostId: "usr-1",
      hostName: "Jordan Lee",
      joinToken: "evt-innovate-001",
      qrCode: "qr-innovate-001",
      status: "active",
      createdAt: "2026-07-08T08:00:00.000Z",
    },
    {
      id: "ses-2",
      title: "Security Operations Briefing",
      description: "Quarterly review for the operations team",
      venue: "Remote Studio",
      date: "2026-07-20",
      time: "14:00",
      category: "Security",
      maxParticipants: 120,
      hostId: "usr-admin",
      hostName: "Ava Chen",
      joinToken: "evt-secure-002",
      qrCode: "qr-secure-002",
      status: "closed",
      createdAt: "2026-07-01T09:00:00.000Z",
    },
  ],
  participants: [
    {
      id: "p-1",
      sessionId: "ses-1",
      name: "Mina Patel",
      email: "mina@contoso.com",
      phone: "9000000001",
      college: "Stanford",
      department: "Operations",
      year: "2026",
      company: "Contoso",
      designation: "Analyst",
      registerNumber: "REG-001",
      joinedAt: "2026-07-08T10:20:00.000Z",
    },
  ],
  scanEvents: [],
  feedback: [],
  auditLogs: [
    {
      id: "log-1",
      user: "Ava Chen",
      action: "Login",
      details: "Admin authenticated successfully",
      createdAt: "2026-07-09T07:00:00.000Z",
      browser: "Chrome",
      device: "Windows",
      ipAddress: "10.0.0.15",
    },
  ],
  settings: {
    appName: "QR Session Command Center",
    organization: "Northstar Enterprise",
    theme: "Midnight Glow",
    language: "English",
    timezone: "UTC",
    dateFormat: "MM/DD/YYYY",
    maintenanceMode: false,
    otpEnabled: true,
    jwtExpiryMinutes: 10080,
    googleFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLScJp-hQ4lS_P2Y7Jc9E9pP7VdZf3h_eT5K8o-x-x-x/viewform?entry.1000001={title}&entry.1000002={host}&entry.1000003={date}&entry.1000004={venue}",
  },
};

async function ensureFile() {
  await mkdir(path.dirname(dataPath), { recursive: true });
  try {
    await readFile(dataPath, "utf8");
  } catch {
    await writeFile(dataPath, JSON.stringify(defaultData, null, 2), "utf8");
  }
}

let prismaStoreReady: boolean | null = null;
let prismaStoreError: string | null = null;

async function tryEnablePrismaStore() {
  if (prismaStoreReady !== null) {
    return prismaStoreReady;
  }

  if (!process.env.DATABASE_URL || !prisma) {
    prismaStoreReady = false;
    prismaStoreError = "DATABASE_URL is not configured";
    return false;
  }

  try {
    await prisma.$connect();
    await prisma.$queryRawUnsafe("SELECT 1");
    prismaStoreReady = true;
    return true;
  } catch (error) {
    prismaStoreReady = false;
    prismaStoreError = error instanceof Error ? error.message : "Unknown database error";
    return false;
  }
}

function toIsoString(value: Date | string | null | undefined) {
  if (!value) return "";
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toSettingValue(value: string) {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function normalizeAppSettings(settings: Array<{ key: string; value: string }>): AppSettings {
  const normalized = settings.reduce<Record<string, unknown>>((accumulator, entry) => {
    accumulator[entry.key] = toSettingValue(entry.value);
    return accumulator;
  }, {});

  return normalized as unknown as AppSettings;
}

async function readStoreFromPrisma(): Promise<AppData> {
  const [users, sessions, participants, scanEvents, auditLogs, feedbackEntries, appSettings] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.session.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.participant.findMany({ orderBy: { joinedAt: "desc" } }),
    prisma.scanEvent.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.feedbackEntry.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.appSetting.findMany(),
  ]);

  return {
    users: users.map((user) => ({
      id: user.id,
      name: user.name,
      phone: user.phone,
      role: user.role as UserRole,
      status: user.status as UserStatus,
      createdAt: toIsoString(user.createdAt),
    })),
    sessions: sessions.map((session) => ({
      id: session.id,
      title: session.title,
      description: session.description,
      venue: session.venue ?? "",
      date: session.date ?? "",
      time: session.time ?? "",
      category: session.category ?? "",
      maxParticipants: Number(session.maxParticipants ?? 100),
      hostId: session.hostId,
      hostName: session.hostName ?? "Host",
      joinToken: session.joinToken,
      joinUrl: session.joinUrl ?? "",
      qrUrl: session.qrUrl ?? "",
      qrCode: session.qrUrl ?? "",
      sessionId: session.sessionId ?? session.id,
      status: (session.status as SessionStatus) ?? "active",
      createdAt: toIsoString(session.createdAt),
      scanCount: Number(session.scanCount ?? 0),
      successfulJoins: Number(session.successfulJoins ?? 0),
      failedScans: Number(session.failedScans ?? 0),
      duplicateScans: Number(session.duplicateScans ?? 0),
      lastScannedAt: session.lastScannedAt ? toIsoString(session.lastScannedAt) : undefined,
      startsAt: session.startsAt ? toIsoString(session.startsAt) : undefined,
      endsAt: session.endsAt ? toIsoString(session.endsAt) : undefined,
      expiresAt: session.expiresAt ? toIsoString(session.expiresAt) : undefined,
    })),
    participants: participants.map((participant) => ({
      id: participant.id,
      sessionId: participant.sessionId,
      name: participant.name,
      email: participant.email ?? "",
      phone: participant.phone,
      college: participant.college ?? "",
      department: participant.department ?? "",
      year: participant.year ?? "",
      company: participant.company ?? "",
      designation: participant.designation ?? "",
      registerNumber: participant.registerNumber ?? "",
      joinedAt: toIsoString(participant.joinedAt),
    })),
    scanEvents: scanEvents.map((scanEvent) => ({
      id: scanEvent.id,
      sessionId: scanEvent.sessionId,
      eventType: scanEvent.eventType as ScanEvent["eventType"],
      createdAt: toIsoString(scanEvent.createdAt),
      ipAddress: scanEvent.ipAddress ?? undefined,
      browser: scanEvent.browser ?? undefined,
      device: scanEvent.device ?? undefined,
      userAgent: scanEvent.userAgent ?? undefined,
    })),
    feedback: feedbackEntries.map((entry) => ({
      id: entry.id,
      sessionId: entry.sessionId,
      joinToken: entry.joinToken,
      email: entry.email ?? "",
      username: entry.username ?? "",
      registerNumber: entry.registerNumber ?? "",
      department: entry.department ?? "",
      academicYear: entry.academicYear ?? "",
      participantRole: entry.participantRole ?? "",
      overallRating: entry.overallRating,
      contentRelevance: entry.contentRelevance,
      followUpInterest: entry.followUpInterest,
      recommend: entry.recommend,
      difficultyLevel: entry.difficultyLevel ?? "",
      favoritePart: entry.favoritePart ?? "",
      suggestions: entry.suggestions ?? "",
      npsScore: entry.npsScore ?? "",
      qrExperience: entry.qrExperience ?? "",
      certificateExperience: entry.certificateExperience ?? "",
      learningOutcomes: entry.learningOutcomes ?? "",
      selectedTopics: entry.selectedTopics ?? [],
      futureInterests: entry.futureInterests ?? [],
      preferredSessionMode: entry.preferredSessionMode ?? "",
      preferredTime: entry.preferredTime ?? "",
      preferredLanguage: entry.preferredLanguage ?? "",
      notificationPreference: entry.notificationPreference ?? "",
      comments: entry.comments ?? "",
      createdAt: toIsoString(entry.createdAt),
    })),
    auditLogs: auditLogs.map((auditLog) => ({
      id: auditLog.id,
      user: auditLog.userName,
      action: auditLog.action,
      details: auditLog.details,
      createdAt: toIsoString(auditLog.createdAt),
      browser: auditLog.browser ?? "",
      device: auditLog.device ?? "",
      ipAddress: auditLog.ipAddress ?? "",
    })),
    settings: normalizeAppSettings(appSettings) as AppSettings,
  };
}

async function writeStoreToPrisma(data: AppData) {
  await prisma.$transaction(async (tx) => {
    await tx.user.deleteMany();
    await tx.session.deleteMany();
    await tx.participant.deleteMany();
    await tx.scanEvent.deleteMany();
    await tx.auditLog.deleteMany();
    await tx.feedbackEntry.deleteMany();
    await tx.appSetting.deleteMany();

    await tx.user.createMany({
      data: data.users.map((user) => ({
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        status: user.status,
        createdAt: new Date(user.createdAt),
      })),
    });

    await tx.session.createMany({
      data: data.sessions.map((session) => ({
        id: session.id,
        sessionId: session.sessionId ?? session.id,
        joinToken: session.joinToken,
        joinUrl: session.joinUrl ?? "",
        qrUrl: session.qrUrl ?? "",
        title: session.title,
        description: session.description,
        hostId: session.hostId,
        hostName: session.hostName,
        venue: session.venue ?? "",
        date: session.date ?? "",
        time: session.time ?? "",
        category: session.category ?? "",
        maxParticipants: session.maxParticipants ?? 100,
        scanCount: Number(session.scanCount ?? 0),
        successfulJoins: Number(session.successfulJoins ?? 0),
        failedScans: Number(session.failedScans ?? 0),
        duplicateScans: Number(session.duplicateScans ?? 0),
        lastScannedAt: session.lastScannedAt ? new Date(session.lastScannedAt) : null,
        startsAt: session.startsAt ? new Date(session.startsAt) : null,
        endsAt: session.endsAt ? new Date(session.endsAt) : null,
        expiresAt: session.expiresAt ? new Date(session.expiresAt) : null,
        status: session.status,
        createdAt: new Date(session.createdAt),
      })),
    });

    await tx.participant.createMany({
      data: data.participants.map((participant) => ({
        id: participant.id,
        sessionId: participant.sessionId,
        name: participant.name,
        email: participant.email ?? "",
        phone: participant.phone,
        registerNumber: participant.registerNumber ?? "",
        college: participant.college ?? "",
        department: participant.department ?? "",
        year: participant.year ?? "",
        company: participant.company ?? "",
        designation: participant.designation ?? "",
        joinedAt: new Date(participant.joinedAt),
      })),
    });

    await tx.scanEvent.createMany({
      data: data.scanEvents.map((scanEvent) => ({
        id: scanEvent.id,
        sessionId: scanEvent.sessionId,
        eventType: scanEvent.eventType,
        ipAddress: scanEvent.ipAddress ?? null,
        browser: scanEvent.browser ?? null,
        device: scanEvent.device ?? null,
        userAgent: scanEvent.userAgent ?? null,
        createdAt: new Date(scanEvent.createdAt),
      })),
    });

    await tx.auditLog.createMany({
      data: data.auditLogs.map((auditLog) => ({
        id: auditLog.id,
        userName: auditLog.user,
        action: auditLog.action,
        details: auditLog.details,
        browser: auditLog.browser ?? null,
        device: auditLog.device ?? null,
        ipAddress: auditLog.ipAddress ?? null,
        createdAt: new Date(auditLog.createdAt),
      })),
    });

    await tx.feedbackEntry.createMany({
      data: data.feedback.map((entry) => ({
        id: entry.id,
        sessionId: entry.sessionId,
        joinToken: entry.joinToken,
        email: entry.email ?? null,
        username: entry.username ?? null,
        registerNumber: entry.registerNumber ?? null,
        department: entry.department ?? null,
        academicYear: entry.academicYear ?? null,
        participantRole: entry.participantRole ?? null,
        overallRating: entry.overallRating,
        contentRelevance: entry.contentRelevance,
        followUpInterest: entry.followUpInterest,
        recommend: entry.recommend,
        difficultyLevel: entry.difficultyLevel ?? null,
        favoritePart: entry.favoritePart ?? null,
        suggestions: entry.suggestions ?? null,
        npsScore: entry.npsScore,
        qrExperience: entry.qrExperience,
        certificateExperience: entry.certificateExperience,
        learningOutcomes: entry.learningOutcomes,
        selectedTopics: entry.selectedTopics ?? [],
        futureInterests: entry.futureInterests ?? [],
        preferredSessionMode: entry.preferredSessionMode ?? null,
        preferredTime: entry.preferredTime ?? null,
        preferredLanguage: entry.preferredLanguage ?? null,
        notificationPreference: entry.notificationPreference ?? null,
        comments: entry.comments ?? null,
        createdAt: new Date(entry.createdAt),
      })),
    });

    await tx.appSetting.createMany({
      data: Object.entries(data.settings).map(([key, value]) => ({
        key,
        value: JSON.stringify(value),
      })),
    });
  });
}

export async function readStore(): Promise<AppData> {
  if (await tryEnablePrismaStore()) {
    try {
      return await readStoreFromPrisma();
    } catch (error) {
      prismaStoreReady = false;
      prismaStoreError = error instanceof Error ? error.message : "Unknown read error";
    }
  }

  await ensureFile();
  const content = await readFile(dataPath, "utf8");
  return JSON.parse(content) as AppData;
}

export async function writeStore(data: AppData) {
  if (await tryEnablePrismaStore()) {
    try {
      await writeStoreToPrisma(data);
      return;
    } catch (error) {
      prismaStoreReady = false;
      prismaStoreError = error instanceof Error ? error.message : "Unknown write error";
    }
  }

  await ensureFile();
  await writeFile(dataPath, JSON.stringify(data, null, 2), "utf8");
}

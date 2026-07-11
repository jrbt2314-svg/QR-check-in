import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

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

export async function readStore(): Promise<AppData> {
  await ensureFile();
  const content = await readFile(dataPath, "utf8");
  return JSON.parse(content) as AppData;
}

export async function writeStore(data: AppData) {
  await ensureFile();
  await writeFile(dataPath, JSON.stringify(data, null, 2), "utf8");
}

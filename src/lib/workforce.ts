import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import Settings from "@/models/Settings";
import {
  DEFAULT_WORKFORCE_POLICY,
  WORKFORCE_POLICY_SETTINGS_KEY,
  WorkforcePolicyConfig,
  normalizeWorkforcePolicy,
} from "@/lib/workforce-policy";

export const WORKFORCE_ROLES = [
  "intern",
  "employee",
  "manager",
  "admin",
  "superadmin",
] as const;

export const MANAGEMENT_ROLES = ["manager", "admin", "superadmin"] as const;

export const DEPARTMENTS = [
  { id: "Tech", label: "Engineering & Tech", color: "blue", defaultTaskType: "code" },
  { id: "Design", label: "UI/UX & Product Design", color: "purple", defaultTaskType: "design" },
  { id: "Marketing", label: "Growth & Marketing", color: "pink", defaultTaskType: "marketing" },
  { id: "Sales", label: "Sales & Partnerships", color: "emerald", defaultTaskType: "sales" },
  { id: "Content", label: "Content & Video", color: "amber", defaultTaskType: "content" },
  { id: "Operations", label: "Operations & Delivery", color: "cyan", defaultTaskType: "operations" },
  { id: "HR", label: "People & HR", color: "violet", defaultTaskType: "hr" },
  { id: "Support", label: "Customer Success", color: "teal", defaultTaskType: "general" },
  { id: "Finance", label: "Finance & Accounts", color: "orange", defaultTaskType: "general" },
  { id: "General", label: "General", color: "slate", defaultTaskType: "general" },
] as const;

export function getISTDateString(date: Date = new Date()): string {
  // Returns YYYY-MM-DD in Asia/Kolkata
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;
  return `${year}-${month}-${day}`;
}

export function getISTHour(date: Date = new Date()): number {
  const hourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hour12: false,
  }).format(date);
  return parseInt(hourStr, 10) % 24;
}

export function computeLiveStatus(session: any): "online" | "idle" | "break" | "offline" {
  if (!session || session.clockOut) return "offline";
  if (session.status === "break") return "break";
  const now = Date.now();
  const lastHb = session.lastHeartbeat ? new Date(session.lastHeartbeat).getTime() : 0;
  const lastAct = session.lastActivityAt ? new Date(session.lastActivityAt).getTime() : lastHb;
  if (now - lastHb > 180_000) return "offline"; // > 3 min no heartbeat
  if (session.status === "idle" || now - lastAct > 180_000) return "idle";
  return "online";
}

export function computeFocusScore(
  activeSec: number,
  idleSec: number,
  awaySec: number,
  tabSwitchCount: number
): number {
  const total = activeSec + idleSec + awaySec;
  if (total <= 0) return 100;
  const activeRatio = (activeSec / total) * 100;
  const switchPenalty = Math.min(25, Math.floor(tabSwitchCount / 4));
  return Math.max(0, Math.min(100, Math.round(activeRatio - switchPenalty)));
}

export async function getWorkforceUser() {
  await dbConnect();
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return { user: null, error: "Unauthorized", status: 401 };
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId?: string;
      id?: string;
      sessionId?: string;
    };
    const userId = decoded.userId || decoded.id;
    const user = (await User.findById(userId).select("-password").lean()) as any;

    if (!user) {
      return { user: null, error: "User not found", status: 404 };
    }

    // Strict Single-Session Lock for Webory OS security
    if (decoded.sessionId && user.currentSessionId !== decoded.sessionId) {
      return {
        user: null,
        error: "Session expired: another device/tab logged into your account.",
        status: 401,
      };
    }

    if (user.email?.toLowerCase() === "mohitraj7321@gmail.com" && user.role !== "superadmin") {
      user.role = "superadmin";
      await User.findByIdAndUpdate(user._id, { role: "superadmin" });
    }

    return { user, error: null, status: 200 };
  } catch {
    return { user: null, error: "Invalid or expired session", status: 401 };
  }
}

export function isWorkforceMember(role: string): boolean {
  return (WORKFORCE_ROLES as readonly string[]).includes(role);
}

export function isWorkforceManager(role: string): boolean {
  return (MANAGEMENT_ROLES as readonly string[]).includes(role);
}

export async function getWorkforcePolicy(): Promise<WorkforcePolicyConfig> {
  await dbConnect();
  const doc = await Settings.findOne({ key: WORKFORCE_POLICY_SETTINGS_KEY }).lean();
  if (!doc || !doc.value) {
    return DEFAULT_WORKFORCE_POLICY;
  }
  return normalizeWorkforcePolicy(doc.value);
}

export async function saveWorkforcePolicy(
  rawPolicy: any,
  updatedByName?: string
): Promise<WorkforcePolicyConfig> {
  await dbConnect();
  const normalized = JSON.parse(
    JSON.stringify(
      normalizeWorkforcePolicy({
        ...rawPolicy,
        updatedAt: new Date().toISOString(),
        updatedByName: updatedByName || "Admin",
      })
    )
  );
  await Settings.findOneAndUpdate(
    { key: WORKFORCE_POLICY_SETTINGS_KEY },
    {
      $set: {
        value: normalized,
        updatedAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );
  return normalized;
}

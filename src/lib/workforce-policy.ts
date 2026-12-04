export type BreakType = "morning_tea" | "lunch" | "evening";
export type BreakRequirement = "compulsory" | "optional" | "not_compulsory";

export interface BreakRule {
  enabled: boolean;
  label: string;
  durationMinutes: number;
  requirement: BreakRequirement;
  windowStart: string; // HH:mm IST
  windowEnd: string;   // HH:mm IST
  maxPerDay: number;   // default 1
}

export interface RolePolicyConfig {
  label: string;
  officeStart: string; // HH:mm 24h
  officeEnd: string;   // HH:mm 24h
  workingDaysPerWeek: number; // e.g., 6, 6.5, 5
  weeklyOffDays: number;      // e.g., 1, 2
  lunchSummaryMinutes: number; // Policy table lunch (e.g., 30 min / 60 min)
  dailyWorkHours: number;      // e.g., 5.5 / 8
  attendanceMandatory: boolean;
  strictBreakWindows: boolean; // Option 3: true = enforce windowStart–windowEnd, false = anytime in shift
  notes?: string;
  breaks: {
    morning_tea: BreakRule;
    lunch: BreakRule;
    evening: BreakRule;
  };
}

export interface WorkforcePolicyConfig {
  intern: RolePolicyConfig;
  employee: RolePolicyConfig;
  updatedAt?: string;
  updatedByName?: string;
}

export const WORKFORCE_POLICY_SETTINGS_KEY = "workforce_policies";

export const DEFAULT_WORKFORCE_POLICY: WorkforcePolicyConfig = {
  intern: {
    label: "Intern",
    officeStart: "10:00",
    officeEnd: "17:00",
    workingDaysPerWeek: 6,
    weeklyOffDays: 1,
    lunchSummaryMinutes: 30,
    dailyWorkHours: 5.5,
    attendanceMandatory: true,
    strictBreakWindows: true,
    notes: "Standard internship shift with mandatory attendance.",
    breaks: {
      morning_tea: {
        enabled: true,
        label: "Morning Tea Break",
        durationMinutes: 10,
        requirement: "compulsory",
        windowStart: "11:00",
        windowEnd: "12:30",
        maxPerDay: 1,
      },
      lunch: {
        enabled: true,
        label: "Lunch Break",
        durationMinutes: 30,
        requirement: "compulsory",
        windowStart: "13:00",
        windowEnd: "14:30",
        maxPerDay: 1,
      },
      evening: {
        enabled: false,
        label: "Evening Break",
        durationMinutes: 0,
        requirement: "not_compulsory",
        windowStart: "16:00",
        windowEnd: "16:45",
        maxPerDay: 1,
      },
    },
  },
  employee: {
    label: "Employee",
    officeStart: "10:00",
    officeEnd: "19:00",
    workingDaysPerWeek: 5,
    weeklyOffDays: 2,
    lunchSummaryMinutes: 60,
    dailyWorkHours: 8,
    attendanceMandatory: true,
    strictBreakWindows: true,
    notes: "Full-time employee shift with mandatory attendance.",
    breaks: {
      morning_tea: {
        enabled: true,
        label: "Morning Tea Break",
        durationMinutes: 15,
        requirement: "compulsory",
        windowStart: "11:00",
        windowEnd: "12:30",
        maxPerDay: 1,
      },
      lunch: {
        enabled: true,
        label: "Lunch Break",
        durationMinutes: 45,
        requirement: "compulsory",
        windowStart: "13:00",
        windowEnd: "14:30",
        maxPerDay: 1,
      },
      evening: {
        enabled: true,
        label: "Evening Break",
        durationMinutes: 10,
        requirement: "optional",
        windowStart: "16:30",
        windowEnd: "17:45",
        maxPerDay: 1,
      },
    },
  },
};

const HHMM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

function sanitizeBreakRule(input: any, fallback: BreakRule): BreakRule {
  const requirement: BreakRequirement =
    input?.requirement === "compulsory" ||
    input?.requirement === "optional" ||
    input?.requirement === "not_compulsory"
      ? input.requirement
      : fallback.requirement;

  const durationMinutes = Math.max(
    0,
    Math.min(180, Math.round(Number(input?.durationMinutes ?? fallback.durationMinutes) || 0))
  );

  const enabled =
    typeof input?.enabled === "boolean"
      ? input.enabled
      : requirement !== "not_compulsory" || durationMinutes > 0;

  const windowStart = HHMM_REGEX.test(String(input?.windowStart || ""))
    ? String(input.windowStart)
    : fallback.windowStart;
  const windowEnd = HHMM_REGEX.test(String(input?.windowEnd || ""))
    ? String(input.windowEnd)
    : fallback.windowEnd;
  const maxPerDay = Math.max(
    1,
    Math.min(5, Math.round(Number(input?.maxPerDay ?? fallback.maxPerDay) || fallback.maxPerDay))
  );

  return {
    enabled,
    label: String(input?.label || fallback.label).slice(0, 60),
    durationMinutes,
    requirement,
    windowStart,
    windowEnd,
    maxPerDay,
  };
}

function sanitizeRolePolicy(input: any, fallback: RolePolicyConfig): RolePolicyConfig {
  const officeStart = HHMM_REGEX.test(String(input?.officeStart || ""))
    ? String(input.officeStart)
    : fallback.officeStart;
  const officeEnd = HHMM_REGEX.test(String(input?.officeEnd || ""))
    ? String(input.officeEnd)
    : fallback.officeEnd;

  const workingDaysPerWeek = Math.max(
    1,
    Math.min(7, Number(input?.workingDaysPerWeek ?? fallback.workingDaysPerWeek) || fallback.workingDaysPerWeek)
  );
  const weeklyOffDays = Math.max(
    0,
    Math.min(6, Number(input?.weeklyOffDays ?? fallback.weeklyOffDays) ?? fallback.weeklyOffDays)
  );
  const lunchSummaryMinutes = Math.max(
    0,
    Math.min(180, Math.round(Number(input?.lunchSummaryMinutes ?? fallback.lunchSummaryMinutes) || 0))
  );
  const dailyWorkHours = Math.max(
    1,
    Math.min(16, Number(input?.dailyWorkHours ?? fallback.dailyWorkHours) || fallback.dailyWorkHours)
  );

  return {
    label: fallback.label,
    officeStart,
    officeEnd,
    workingDaysPerWeek: Math.round(workingDaysPerWeek * 10) / 10,
    weeklyOffDays: Math.round(weeklyOffDays * 10) / 10,
    lunchSummaryMinutes,
    dailyWorkHours: Math.round(dailyWorkHours * 10) / 10,
    attendanceMandatory:
      typeof input?.attendanceMandatory === "boolean"
        ? input.attendanceMandatory
        : fallback.attendanceMandatory,
    strictBreakWindows:
      typeof input?.strictBreakWindows === "boolean"
        ? input.strictBreakWindows
        : fallback.strictBreakWindows,
    notes: String(input?.notes ?? fallback.notes ?? "").slice(0, 200),
    breaks: {
      morning_tea: sanitizeBreakRule(input?.breaks?.morning_tea, fallback.breaks.morning_tea),
      lunch: sanitizeBreakRule(input?.breaks?.lunch, fallback.breaks.lunch),
      evening: sanitizeBreakRule(input?.breaks?.evening, fallback.breaks.evening),
    },
  };
}

export function normalizeWorkforcePolicy(raw: any): WorkforcePolicyConfig {
  return {
    intern: sanitizeRolePolicy(raw?.intern, DEFAULT_WORKFORCE_POLICY.intern),
    employee: sanitizeRolePolicy(raw?.employee, DEFAULT_WORKFORCE_POLICY.employee),
    updatedAt: raw?.updatedAt ? String(raw.updatedAt) : undefined,
    updatedByName: raw?.updatedByName ? String(raw.updatedByName) : undefined,
  };
}

export function getRolePolicyKey(role?: string, employmentType?: string): "intern" | "employee" {
  if (role === "intern" || employmentType === "intern") return "intern";
  return "employee";
}

export function resolveMemberPolicy(
  policy: WorkforcePolicyConfig | null | undefined,
  role?: string,
  employmentType?: string
): RolePolicyConfig {
  const safePolicy = policy ? normalizeWorkforcePolicy(policy) : DEFAULT_WORKFORCE_POLICY;
  return safePolicy[getRolePolicyKey(role, employmentType)];
}

export function formatTime12h(hhmm?: string): string {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return hhmm || "--";
  const [hStr, mStr] = hhmm.split(":");
  const h24 = parseInt(hStr, 10);
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 || 12;
  return mStr === "00" ? `${h12} ${suffix}` : `${h12}:${mStr} ${suffix}`;
}

export function formatMinutesReadable(minutes: number): string {
  if (minutes <= 0) return "0 min";
  if (minutes === 60) return "1 hour";
  if (minutes > 60 && minutes % 60 === 0) return `${minutes / 60} hours`;
  return `${minutes} min`;
}

export function countWorkingDaysForPolicy(
  yearMonth: string,
  rolePolicy: RolePolicyConfig
): number {
  const [yStr, mStr] = yearMonth.split("-");
  const year = parseInt(yStr, 10);
  const month = parseInt(mStr, 10);
  if (!year || !month || month < 1 || month > 12) return 26;

  const daysInMonth = new Date(year, month, 0).getDate();
  if (rolePolicy.weeklyOffDays === 1 && rolePolicy.workingDaysPerWeek === 6) {
    let working = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      if (new Date(year, month - 1, d).getDay() !== 0) working++;
    }
    return working;
  }
  if (rolePolicy.weeklyOffDays === 2 && rolePolicy.workingDaysPerWeek === 5) {
    let working = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const dow = new Date(year, month - 1, d).getDay();
      if (dow !== 0 && dow !== 6) working++;
    }
    return working;
  }
  // Flexible/fractional weekly days (e.g. 6.5 working days/week)
  const effectiveDaysPerWeek = Math.min(7, Math.max(1, rolePolicy.workingDaysPerWeek));
  return Math.max(1, Math.min(daysInMonth, Math.round((effectiveDaysPerWeek / 7) * daysInMonth)));
}

export function parseHHMMToMinutes(hhmm?: string): number {
  if (!hhmm || !HHMM_REGEX.test(hhmm)) return 0;
  const [h, m] = hhmm.split(":").map((n) => parseInt(n, 10));
  return h * 60 + m;
}

export function getISTMinutesOfDay(date: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const hour = parseInt(parts.find((p) => p.type === "hour")?.value || "0", 10) % 24;
  const minute = parseInt(parts.find((p) => p.type === "minute")?.value || "0", 10);
  return hour * 60 + minute;
}

export function isWithinBreakWindow(rule: BreakRule, date: Date = new Date()): boolean {
  const nowMin = getISTMinutesOfDay(date);
  const startMin = parseHHMMToMinutes(rule.windowStart);
  const endMin = parseHHMMToMinutes(rule.windowEnd);
  if (endMin <= startMin) return true;
  return nowMin >= startMin && nowMin <= endMin;
}

export function computeBreakOverSeconds(
  b: { start: string | Date; end?: string | Date | null; allowedMinutes?: number; overBreakSeconds?: number },
  nowMs: number = Date.now()
): number {
  if (!b.end && b.start) {
    const elapsed = Math.max(0, Math.floor((nowMs - new Date(b.start).getTime()) / 1000));
    const allowedSec = Math.max(0, (b.allowedMinutes || 0) * 60);
    return Math.max(0, elapsed - allowedSec);
  }
  if (typeof b.overBreakSeconds === "number" && b.overBreakSeconds >= 0) {
    return b.overBreakSeconds;
  }
  if (b.start && b.end) {
    const elapsed = Math.max(
      0,
      Math.floor((new Date(b.end).getTime() - new Date(b.start).getTime()) / 1000)
    );
    const allowedSec = Math.max(0, (b.allowedMinutes || 0) * 60);
    return Math.max(0, elapsed - allowedSec);
  }
  return 0;
}

export function computeTotalOverBreakSeconds(
  breaks: Array<{
    start: string | Date;
    end?: string | Date | null;
    allowedMinutes?: number;
    overBreakSeconds?: number;
  }> = [],
  nowMs: number = Date.now()
): number {
  return breaks.reduce((sum, b) => sum + computeBreakOverSeconds(b, nowMs), 0);
}


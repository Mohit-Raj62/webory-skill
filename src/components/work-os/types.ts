export interface WorkUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  avatar?: string | null;
  xp?: number;
  workProfile?: {
    department?: string;
    designation?: string;
    employeeCode?: string;
    employmentType?: string;
    shiftStart?: string;
    shiftEnd?: string;
  };
}

export interface WorkChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface WorkTaskItem {
  _id: string;
  ticketKey: string;
  title: string;
  description: string;
  department: string;
  taskType: "code" | "design" | "marketing" | "sales" | "operations" | "hr" | "content" | "general";
  priority: "P0" | "P1" | "P2" | "P3";
  status: "todo" | "in_progress" | "in_review" | "changes_requested" | "done";
  sprintName?: string;
  dueDate: string;
  estimatedMinutes: number;
  activeSecondsSpent: number;
  checklist: WorkChecklistItem[];
  referenceLinks?: { label: string; url: string }[];
  workspaceDraft?: {
    code?: string;
    language?: string;
    notes?: string;
    deliverableUrl?: string;
    attachments?: { name: string; url: string; size?: number }[];
  };
  assignee?: WorkUser | string;
  assignedBy?: { firstName: string; lastName: string; role: string };
}

export interface WorkSessionItem {
  _id: string;
  date: string;
  department: string;
  status: "online" | "idle" | "break" | "offline";
  computedStatus?: "online" | "idle" | "break" | "offline";
  clockIn: string;
  clockOut?: string | null;
  lastHeartbeat: string;
  lastActivityAt: string;
  currentApp: string;
  currentTaskId?: string | null;
  currentTaskKey?: string;
  activeSeconds: number;
  idleSeconds: number;
  awaySeconds: number;
  tabSwitchCount: number;
  focusScore: number;
  ecoModeEnabled: boolean;
  breaks: {
    start: string;
    end?: string | null;
    reason: string;
    breakType?: "morning_tea" | "lunch" | "evening" | "custom";
    allowedMinutes?: number;
    overBreakSeconds?: number;
  }[];
  totalOverBreakSeconds?: number;
  hourlyBuckets: { hour: number; activeSec: number; idleSec: number; awaySec: number }[];
  eodReport?: {
    completedSummary?: string;
    blockers?: string;
    nextDayPlan?: string;
    submittedAt?: string | null;
  };
  presenceCheck?: {
    pending: boolean;
    sentAt?: string | null;
    respondedAt?: string | null;
    missedCount?: number;
  };
}

export function formatDuration(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function formatHMS(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds || 0));
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export function getPriorityBadge(priority: string): string {
  switch (priority) {
    case "P0":
      return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25";
    case "P1":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25";
    case "P2":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25";
    default:
      return "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/25";
  }
}

export function getDeptBadge(dept: string): string {
  switch (dept) {
    case "Tech":
    case "Sales":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25";
    case "Design":
    case "Marketing":
      return "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25";
    default:
      return "bg-zinc-500/10 text-zinc-700 dark:text-zinc-300 border-zinc-500/20";
  }
}

export const DEPARTMENT_LIST = [
  "Tech",
  "Design",
  "Marketing",
  "Sales",
  "Content",
  "Operations",
  "HR",
  "Support",
  "Finance",
  "General",
] as const;

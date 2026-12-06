"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  Activity,
  Plus,
  Bell,
  CheckCircle2,
  XCircle,
  Download,
  RefreshCw,
  ShieldCheck,
  Clock,
  Leaf,
  Play,
  Star,
  UserPlus,
  ExternalLink,
  Loader2,
  Layers,
  ClipboardCheck,
  FileSpreadsheet,
  Copy,
  Mail,
  CalendarPlus,
  Wallet,
  Pencil,
  UserMinus,
  RotateCcw,
  SlidersHorizontal,
  Building2,
} from "lucide-react";
import { toast } from "sonner";
import "./workos-theme.css";
import {
  DEPARTMENT_LIST,
  formatDuration,
  getDeptBadge,
  getPriorityBadge,
} from "./types";
import { useWorkOSTheme } from "./useWorkOSTheme";
import { ThemeModeSwitcher } from "./ThemeModeSwitcher";
import { WorkPolicyManager } from "./WorkPolicyManager";
import { computeTotalOverBreakSeconds } from "@/lib/workforce-policy";
import {
  BANK_BULK_FORMATS,
  BankBulkFormat,
  buildBankBulkExport,
} from "@/lib/bank-bulk-export";

type TabId = "floor" | "tasks" | "reviews" | "leaves" | "payroll" | "directory" | "policy";

export function WorkforceCommandCenter({ embedded = false }: { embedded?: boolean }) {
  const { preference, resolvedTheme, setPreference } = useWorkOSTheme();

  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>("floor");
  const [department, setDepartment] = useState<string>("ALL");
  const [data, setData] = useState<any>(null);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [creatingTask, setCreatingTask] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    department: "Tech",
    taskType: "code",
    priority: "P2",
    assigneeId: "",
    sprintName: "Sprint-1",
    dueDate: new Date(Date.now() + 2 * 86400_000).toISOString().slice(0, 10),
    estimatedMinutes: 120,
    checklistText:
      "Review ticket scope\nExecute work inside Webory OS\nVerify deliverable before submitting",
  });

  const [showMemberModal, setShowMemberModal] = useState(false);
  const [assigningMember, setAssigningMember] = useState(false);
  const [memberForm, setMemberForm] = useState({
    targetUserId: "",
    role: "intern",
    department: "Tech",
    designation: "Software Intern",
    employmentType: "intern",
    employeeCode: "",
    monthlyStipendOrSalary: "",
  });

  // Leaves & Payroll state
  const [leavesList, setLeavesList] = useState<any[]>([]);
  const [leaveStatusFilter, setLeaveStatusFilter] = useState("ALL");
  const [payrollMonth, setPayrollMonth] = useState(new Date().toISOString().slice(0, 7));
  const [payrollRows, setPayrollRows] = useState<any[]>([]);
  const [workingDaysInMonth, setWorkingDaysInMonth] = useState(26);
  const [editingCompRow, setEditingCompRow] = useState<any>(null);
  const [compAmount, setCompAmount] = useState("");
  const [compQuota, setCompQuota] = useState("2");
  const [savingComp, setSavingComp] = useState(false);
  const [payingRow, setPayingRow] = useState<any>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("bank_transfer");
  const [payUtr, setPayUtr] = useState("");
  const [payRemarks, setPayRemarks] = useState("");
  const [savingPayout, setSavingPayout] = useState(false);
  const [bulkFormat, setBulkFormat] = useState<BankBulkFormat>("generic_neft");
  const [debitAccountNo, setDebitAccountNo] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("wos_company_debit_acc") || "" : ""
  );
  const [onlyVerifiedKyc, setOnlyVerifiedKyc] = useState(false);
  const [showBulkPayModal, setShowBulkPayModal] = useState(false);
  const [bulkPayMethod, setBulkPayMethod] = useState("neft");
  const [bulkPayUtr, setBulkPayUtr] = useState("");
  const [bulkPayRemarks, setBulkPayRemarks] = useState("");
  const [savingBulkPay, setSavingBulkPay] = useState(false);
  const [confirmOffboard, setConfirmOffboard] = useState<any>(null);
  const [offboarding, setOffboarding] = useState(false);

  const [reviewingSub, setReviewingSub] = useState<any>(null);
  const [playbackIdx, setPlaybackIdx] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchCommandData = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/admin/workforce?department=${encodeURIComponent(department)}`
      );
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [department]);

  useEffect(() => {
    fetchCommandData();
    const id = setInterval(() => {
      if (!document.hidden) fetchCommandData();
    }, 30000);
    return () => clearInterval(id);
  }, [fetchCommandData]);

  const fetchLeavesData = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/work-os/leaves?scope=all&department=${encodeURIComponent(
          department
        )}&status=${encodeURIComponent(leaveStatusFilter)}`
      );
      if (res.ok) {
        const json = await res.json();
        setLeavesList(json.leaves || []);
      }
    } catch {
      // silent
    }
  }, [department, leaveStatusFilter]);

  const fetchPayrollData = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/work-os/payroll?scope=all&month=${encodeURIComponent(
          payrollMonth
        )}&department=${encodeURIComponent(department)}`
      );
      if (res.ok) {
        const json = await res.json();
        setPayrollRows(json.rows || []);
        setWorkingDaysInMonth(json.workingDaysInMonth || 26);
      }
    } catch {
      // silent
    }
  }, [payrollMonth, department]);

  useEffect(() => {
    if (tab === "leaves") fetchLeavesData();
    if (tab === "payroll") fetchPayrollData();
  }, [tab, fetchLeavesData, fetchPayrollData]);

  const handleCopyId = (code: string | undefined, name: string) => {
    if (!code) {
      toast.error("No ID assigned yet");
      return;
    }
    navigator.clipboard.writeText(code);
    toast.success(`Copied ${name}'s ID: ${code}`);
  };

  const handleResendIdEmail = async (userId: string, name: string) => {
    try {
      const res = await fetch("/api/admin/workforce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resend_id_email", userId }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(json.message || `ID emailed to ${name}`);
      } else {
        toast.error(json.error || "Could not send email");
      }
    } catch {
      toast.error("Failed to send ID email");
    }
  };

  const handleSendPing = async (userId: string, name: string) => {
    try {
      const res = await fetch("/api/admin/workforce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send_presence_ping", userId }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(`Presence ping sent to ${name}`);
      } else {
        toast.error(json.error || "Could not send ping");
      }
    } catch {
      toast.error("Failed to send ping");
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingTask(true);
    try {
      const checklist = taskForm.checklistText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((text, idx) => ({ id: `chk-${idx + 1}`, text }));

      const res = await fetch("/api/work-os/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...taskForm,
          checklist,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(`Ticket ${json.task.ticketKey} assigned.`);
        setShowTaskModal(false);
        setTaskForm((prev) => ({ ...prev, title: "", description: "" }));
        fetchCommandData();
      } else {
        toast.error(json.error || "Failed to create ticket");
      }
    } catch {
      toast.error("Network error creating task");
    } finally {
      setCreatingTask(false);
    }
  };

  const handleAssignMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssigningMember(true);
    try {
      const res = await fetch("/api/admin/workforce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assign_member",
          ...memberForm,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(
          `Onboarded! Login ID: ${json.user?.workProfile?.employeeCode || "Assigned"}`
        );
        setShowMemberModal(false);
        setMemberForm((prev) => ({ ...prev, employeeCode: "" }));
        fetchCommandData();
      } else {
        toast.error(json.error || "Failed to onboard member");
      }
    } catch {
      toast.error("Failed to assign member");
    } finally {
      setAssigningMember(false);
    }
  };

  const handleReviewDecision = async (decision: "approved" | "changes_requested") => {
    if (!reviewingSub) return;
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/work-os/submissions/${reviewingSub._id}/review`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          reviewComments: reviewComment,
          qualityRating: reviewRating,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(
          decision === "approved"
            ? "Submission Approved (+50 XP awarded)."
            : "Changes requested from assignee."
        );
        setReviewingSub(null);
        setReviewComment("");
        fetchCommandData();
      } else {
        toast.error(json.error || "Review failed");
      }
    } catch {
      toast.error("Network error reviewing submission");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleExportCSV = () => {
    if (!data?.liveFloor) return;
    const rows = [
      [
        "EmployeeCode",
        "Name",
        "Email",
        "Role",
        "Department",
        "LiveStatus",
        "ActiveMinutes",
        "IdleMinutes",
        "FocusScore%",
        "TabSwitches",
        "EODSummary",
      ].join(","),
      ...data.liveFloor.map((m: any) =>
        [
          m.workProfile?.employeeCode || "-",
          `"${m.firstName} ${m.lastName}"`,
          m.email,
          m.role,
          m.workProfile?.department || "General",
          m.liveStatus,
          Math.round((m.session?.activeSeconds || 0) / 60),
          Math.round((m.session?.idleSeconds || 0) / 60),
          m.session?.focusScore ?? 0,
          m.session?.tabSwitchCount ?? 0,
          `"${(m.session?.eodReport?.completedSummary || "").replace(/"/g, '""')}"`,
        ].join(",")
      ),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `webory-workforce-${data.date}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleOffboardMember = async () => {
    if (!confirmOffboard) return;
    setOffboarding(true);
    try {
      const res = await fetch("/api/admin/workforce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "offboard_member", userId: confirmOffboard._id }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(json.message || "Removed from active Workforce (history preserved).");
        setConfirmOffboard(null);
        fetchCommandData();
      } else {
        toast.error(json.error || "Could not remove member");
      }
    } catch {
      toast.error("Network error removing member");
    } finally {
      setOffboarding(false);
    }
  };

  const handleReactivateMember = async (member: any) => {
    try {
      const res = await fetch("/api/admin/workforce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assign_member",
          targetUserId: member._id,
          role: member.workProfile?.previousWorkRole || "intern",
          department: member.workProfile?.department || "Tech",
          designation: member.workProfile?.designation || "Associate",
          employeeCode: member.workProfile?.employeeCode || "",
        }),
      });
      if (res.ok) {
        toast.success(`${member.firstName} re-activated in Workforce OS!`);
        fetchCommandData();
      } else {
        const json = await res.json();
        toast.error(json.error || "Could not re-activate");
      }
    } catch {
      toast.error("Failed to re-activate member");
    }
  };

  const handleLeaveDecision = async (leaveId: string, decision: "approved" | "rejected") => {
    try {
      const res = await fetch("/api/work-os/leaves", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leaveId, decision }),
      });
      if (res.ok) {
        toast.success(`Request ${decision}`);
        fetchLeavesData();
      } else {
        const json = await res.json();
        toast.error(json.error || "Action failed");
      }
    } catch {
      toast.error("Failed to update leave request");
    }
  };

  const handleSaveCompensation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCompRow) return;
    setSavingComp(true);
    try {
      const res = await fetch("/api/admin/workforce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_compensation",
          userId: editingCompRow.userId,
          monthlyStipendOrSalary: Number(compAmount) || 0,
          paidLeaveQuota: Number(compQuota) || 0,
        }),
      });
      if (res.ok) {
        toast.success(`Updated compensation for ${editingCompRow.name}`);
        setEditingCompRow(null);
        fetchPayrollData();
      } else {
        const json = await res.json();
        toast.error(json.error || "Update failed");
      }
    } catch {
      toast.error("Network error updating compensation");
    } finally {
      setSavingComp(false);
    }
  };

  const handleMarkPaid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingRow) return;
    setSavingPayout(true);
    try {
      const res = await fetch("/api/work-os/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "mark_paid",
          userId: payingRow.userId,
          month: payingRow.month || payrollMonth,
          basePay: payingRow.basePay,
          workingDaysInMonth: payingRow.workingDaysInMonth,
          presentDays: payingRow.presentDays,
          paidLeavesCovered: payingRow.paidLeavesCovered,
          payableDays: payingRow.payableDays,
          paidAmount: Number(payAmount) || 0,
          paymentMethod: payMethod,
          utrNumber: payUtr,
          remarks: payRemarks,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(json.message || "Marked as Paid & email sent.");
        setPayingRow(null);
        setPayUtr("");
        setPayRemarks("");
        fetchPayrollData();
      } else {
        toast.error(json.error || "Failed to mark payout");
      }
    } catch {
      toast.error("Network error marking payout");
    } finally {
      setSavingPayout(false);
    }
  };

  const handleRevertPending = async (row: any) => {
    try {
      const res = await fetch("/api/work-os/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "mark_pending",
          userId: row.userId,
          month: row.month || payrollMonth,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.info(json.message || "Reverted to Pending");
        fetchPayrollData();
      } else {
        toast.error(json.error || "Failed to revert");
      }
    } catch {
      toast.error("Network error reverting status");
    }
  };

  const handleKycDecision = async (userId: string, decision: "verify" | "reject") => {
    try {
      const res = await fetch("/api/work-os/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: decision === "verify" ? "verify_kyc" : "reject_kyc",
          userId,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(json.message || "KYC updated");
        fetchPayrollData();
      } else {
        toast.error(json.error || "Could not update KYC");
      }
    } catch {
      toast.error("Network error updating KYC");
    }
  };

  const handleExportPayrollCSV = () => {
    if (!payrollRows.length) return;
    const rows = [
      [
        "EmployeeCode",
        "Name",
        "Email",
        "Role",
        "Department",
        "Month",
        "BaseMonthlyPayINR",
        "PresentDays",
        "PaidLeavesCovered",
        "PayableDays",
        "WorkingDays",
        "DailyTargetHours",
        "PayableHours",
        "MonthlyTargetHours",
        "HourlyRateINR",
        "ActiveHours",
        "AvgFocus%",
        "EstimatedPayoutINR",
        "PaymentStatus",
        "PaidAmountINR",
        "PaymentMethod",
        "UTRNumber",
        "KYCStatus",
        "AccountHolder",
        "BankName",
        "AccountNumber",
        "IFSC",
        "UPI",
      ].join(","),
      ...payrollRows.map((r: any) =>
        [
          r.employeeCode,
          `"${r.name}"`,
          r.email,
          r.role,
          r.department,
          r.month,
          r.basePay,
          r.presentDays,
          r.paidLeavesCovered,
          r.payableDays,
          r.workingDaysInMonth,
          r.dailyTargetHours ?? "",
          r.payableHours ?? "",
          r.monthlyTargetHours ?? "",
          r.hourlyRate ?? "",
          r.totalActiveHours,
          r.avgFocusScore,
          r.estimatedPayout,
          r.payoutStatus || "pending",
          r.paidAmount || r.estimatedPayout,
          r.paymentMethod || "",
          `"${r.utrNumber || ""}"`,
          r.kycStatus || "not_submitted",
          `"${r.bankDetails?.accountHolderName || ""}"`,
          `"${r.bankDetails?.bankName || ""}"`,
          `"${r.bankDetails?.accountNumber || ""}"`,
          `"${r.bankDetails?.ifscCode || ""}"`,
          `"${r.bankDetails?.upiId || ""}"`,
        ].join(",")
      ),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `webory-payroll-${payrollMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getEligibleBulkRows = () =>
    buildBankBulkExport({
      rows: payrollRows,
      month: payrollMonth,
      format: bulkFormat,
      debitAccountNo,
      onlyVerifiedKyc,
    });

  const handleDownloadBankBulkCSV = () => {
    const result = getEligibleBulkRows();
    if (result.exportedRows.length === 0) {
      toast.error(
        `No pending payouts eligible (${result.skippedMissingKyc} missing ${
          bulkFormat === "upi_bulk" ? "UPI ID" : "Bank/IFSC"
        }, ${result.skippedZeroPay} ₹0 payable, ${result.skippedAlreadyPaid} already paid).`
      );
      return;
    }

    const blob = new Blob([result.csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = result.filename;
    link.click();
    URL.revokeObjectURL(url);

    const fmtLabel = BANK_BULK_FORMATS.find((f) => f.id === bulkFormat)?.label || bulkFormat;
    toast.success(
      `Downloaded ${result.exportedRows.length} payouts (₹${result.totalAmount.toLocaleString(
        "en-IN"
      )}) in ${fmtLabel} format.`
    );
  };

  const handleConfirmBulkPay = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = getEligibleBulkRows();
    if (result.exportedRows.length === 0) {
      toast.error("No eligible pending payouts to mark paid.");
      return;
    }
    setSavingBulkPay(true);
    try {
      const res = await fetch("/api/work-os/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bulk_mark_paid",
          month: payrollMonth,
          paymentMethod: bulkPayMethod,
          batchUtr: bulkPayUtr,
          remarks: bulkPayRemarks || `${payrollMonth} Bank Bulk Payout`,
          items: result.exportedRows.map((r: any) => ({
            userId: r.userId,
            paidAmount: Math.round(Number(r.estimatedPayout) || 0),
            basePay: r.basePay,
            workingDaysInMonth: r.workingDaysInMonth,
            presentDays: r.presentDays,
            paidLeavesCovered: r.paidLeavesCovered,
            payableDays: r.payableDays,
          })),
        }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(json.message || "Bulk payout marked as Paid!");
        setShowBulkPayModal(false);
        setBulkPayUtr("");
        setBulkPayRemarks("");
        fetchPayrollData();
      } else {
        toast.error(json.error || "Bulk payout update failed");
      }
    } catch {
      toast.error("Network error marking bulk payout");
    } finally {
      setSavingBulkPay(false);
    }
  };

  const wrapperProps = embedded
    ? { className: "space-y-5 text-[var(--wos-text)]" }
    : {
        "data-wos-theme": resolvedTheme,
        className: `${resolvedTheme === "dark" ? "dark " : ""}wos-root min-h-screen bg-[var(--wos-bg)] text-[var(--wos-text)] p-4 sm:p-6 lg:p-8 space-y-5 transition-colors`,
      };

  if (loading) {
    return (
      <div {...wrapperProps}>
        <div className="min-h-[400px] flex items-center justify-center text-[var(--wos-muted)] gap-2.5">
          <Loader2 className="animate-spin text-emerald-500" size={20} />
          <span className="text-xs">Loading Workforce Command Center...</span>
        </div>
      </div>
    );
  }

  const summary = data?.summary || {};
  const liveFloor = data?.liveFloor || [];
  const offboardedHistory = data?.offboardedHistory || [];
  const tasks = data?.tasks || [];
  const pendingSubmissions = data?.pendingSubmissions || [];
  const candidates = data?.directoryCandidates || [];

  return (
    <div {...wrapperProps}>
      {/* Header */}
      <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight">
              WEBORY{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-emerald-600">
                SKILLS
              </span>{" "}
              <span className="text-[var(--wos-muted)] font-normal">Workforce Command</span>
            </h1>
          </div>
          <p className="text-xs text-[var(--wos-muted)] mt-1">
            Real-time presence floor, multi-department sprint allocation, and verified deliverable review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!embedded && (
            <ThemeModeSwitcher
              preference={preference}
              resolvedTheme={resolvedTheme}
              onChange={setPreference}
            />
          )}
          <button
            onClick={fetchCommandData}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--wos-input)] hover:bg-[var(--wos-hover)] border border-[var(--wos-border)] text-xs font-medium transition"
          >
            <RefreshCw size={13} /> Refresh
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--wos-input)] hover:bg-[var(--wos-hover)] border border-[var(--wos-border)] text-xs font-medium transition"
          >
            <Download size={13} /> Export CSV
          </button>
          <button
            onClick={() => setShowMemberModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold transition"
          >
            <UserPlus size={13} /> Onboard Member
          </button>
          <button
            onClick={() => {
              if (!taskForm.assigneeId && liveFloor[0]?._id) {
                setTaskForm((p) => ({ ...p, assigneeId: liveFloor[0]._id }));
              }
              setShowTaskModal(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
          >
            <Plus size={13} /> Assign Ticket
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Total Team", value: summary.totalMembers || 0, color: "" },
          { label: "Live Working", value: summary.online || 0, color: "text-emerald-600 dark:text-emerald-400" },
          { label: "Idle (>3m)", value: summary.idle || 0, color: "text-amber-600 dark:text-amber-400" },
          { label: "On Break", value: summary.break || 0, color: "text-[var(--wos-muted)]" },
          { label: "Offline", value: summary.offline || 0, color: "text-[var(--wos-subtle)]" },
          { label: "Pending Reviews", value: summary.pendingReviews || 0, color: "text-emerald-600 dark:text-emerald-400" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-3.5"
          >
            <div className="text-[11px] text-[var(--wos-muted)]">{kpi.label}</div>
            <div className={`text-2xl font-semibold mt-1 tabular-nums ${kpi.color}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filter & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-[var(--wos-surface)] border border-[var(--wos-border)] p-1 rounded-xl overflow-x-auto">
          {[
            { id: "floor", label: "Live Office Floor", icon: Activity },
            { id: "tasks", label: `All Tickets (${tasks.length})`, icon: Layers },
            {
              id: "reviews",
              label: `Review Queue (${pendingSubmissions.length})`,
              icon: ClipboardCheck,
            },
            { id: "leaves", label: "Leaves & WFH", icon: CalendarPlus },
            { id: "payroll", label: "Payroll & Stipend", icon: Wallet },
            { id: "directory", label: "EOD & Attendance", icon: FileSpreadsheet },
            { id: "policy", label: "Policy & Breaks", icon: SlidersHorizontal },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as TabId)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  tab === item.id
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25"
                    : "text-[var(--wos-muted)] hover:text-[var(--wos-text)] border border-transparent"
                }`}
              >
                <Icon size={13} />
                {item.label}
              </button>
            );
          })}
        </div>

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-500/50"
        >
          <option value="ALL">All Departments</option>
          {DEPARTMENT_LIST.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* TAB 1: LIVE OFFICE FLOOR */}
      {tab === "floor" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {liveFloor.length === 0 ? (
            <div className="col-span-full bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-10 text-center space-y-2">
              <Users size={26} className="mx-auto text-[var(--wos-subtle)]" />
              <h3 className="text-sm font-semibold">No Workforce Members Yet</h3>
              <p className="text-xs text-[var(--wos-muted)] max-w-md mx-auto">
                Click &quot;Onboard Member&quot; to assign an employee or intern role and department.
              </p>
            </div>
          ) : (
            liveFloor.map((m: any) => {
              const st = m.liveStatus;
              const statusBadge =
                st === "online"
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                  : st === "idle"
                  ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25"
                  : st === "break"
                  ? "bg-zinc-500/15 text-zinc-700 dark:text-zinc-200 border-zinc-500/30"
                  : "bg-[var(--wos-input)] text-[var(--wos-subtle)] border-[var(--wos-border)]";

              return (
                <div
                  key={m._id}
                  className="bg-[var(--wos-surface)] border border-[var(--wos-border)] hover:border-emerald-500/35 rounded-xl p-4 space-y-3 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold">
                          {m.firstName} {m.lastName}
                        </h3>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--wos-input)] border border-[var(--wos-border)] text-[var(--wos-muted)] uppercase">
                          {m.role}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--wos-muted)] mt-0.5 flex items-center gap-1.5 flex-wrap">
                        <span>{m.workProfile?.designation || m.role} •</span>
                        <button
                          type="button"
                          onClick={() => handleCopyId(m.workProfile?.employeeCode, m.firstName)}
                          className="inline-flex items-center gap-1 font-mono text-emerald-600 dark:text-emerald-400 hover:underline"
                          title="Copy Employee / Intern ID"
                        >
                          {m.workProfile?.employeeCode || "No ID"}
                          {m.workProfile?.employeeCode && <Copy size={10} />}
                        </button>
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-md border uppercase ${statusBadge}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          st === "online"
                            ? "bg-emerald-500"
                            : st === "idle"
                            ? "bg-amber-500"
                            : "bg-zinc-400"
                        }`}
                      />
                      {st}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded border ${getDeptBadge(
                        m.workProfile?.department || "General"
                      )}`}
                    >
                      {m.workProfile?.department || "General"}
                    </span>
                    {m.session?.currentTaskKey && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                        {m.session.currentTaskKey}
                      </span>
                    )}
                    {m.session?.currentApp && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[var(--wos-input)] border border-[var(--wos-border)] text-[var(--wos-muted)] capitalize">
                        {m.session.currentApp}
                      </span>
                    )}
                    {m.session?.ecoModeEnabled && (
                      <span className="text-[10px] flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        <Leaf size={10} /> Eco
                      </span>
                    )}
                    {(() => {
                      const overSec = computeTotalOverBreakSeconds(m.session?.breaks || []);
                      if (overSec <= 0) return null;
                      return (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 tabular-nums">
                          Over-Break +{formatDuration(overSec)}
                        </span>
                      );
                    })()}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg p-2.5 tabular-nums">
                    <div>
                      <div className="text-[10px] text-[var(--wos-subtle)]">Active</div>
                      <div className="text-xs font-semibold font-mono flex items-center justify-center gap-1">
                        <Clock size={10} className="text-emerald-500" />
                        {formatDuration(m.session?.activeSeconds || 0)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--wos-subtle)]">Focus</div>
                      <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                        <ShieldCheck size={10} />
                        {m.session?.focusScore ?? 0}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--wos-subtle)]">Away Sw</div>
                      <div className="text-xs font-semibold text-[var(--wos-muted)]">
                        {m.session?.tabSwitchCount ?? 0}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-[var(--wos-muted)] tabular-nums">
                      Done: {m.taskStats.done}/{m.taskStats.total}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleResendIdEmail(m._id, m.firstName)}
                        className="flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--wos-input)] hover:bg-[var(--wos-hover)] border border-[var(--wos-border)] text-[11px] font-medium transition"
                        title="Email ID to member"
                      >
                        <Mail size={11} /> Send ID
                      </button>
                      <button
                        onClick={() => handleSendPing(m._id, m.firstName)}
                        disabled={st === "offline"}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--wos-input)] hover:bg-emerald-500/15 border border-[var(--wos-border)] hover:border-emerald-500/30 text-[11px] font-medium disabled:opacity-35 transition"
                      >
                        <Bell size={11} /> Ping
                      </button>
                      <button
                        onClick={() => setConfirmOffboard(m)}
                        className="flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-[11px] font-medium transition"
                        title="Remove from Workforce (preserve history)"
                      >
                        <UserMinus size={11} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: ALL TICKETS */}
      {tab === "tasks" && (
        <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--wos-input)] text-[var(--wos-muted)] uppercase text-[10px] border-b border-[var(--wos-border)]">
                <tr>
                  <th className="p-3.5">Ticket</th>
                  <th className="p-3.5">Title</th>
                  <th className="p-3.5">Dept</th>
                  <th className="p-3.5">Assignee</th>
                  <th className="p-3.5">Priority</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Logged</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--wos-border)]">
                {tasks.map((t: any) => (
                  <tr key={t._id} className="hover:bg-[var(--wos-hover)]">
                    <td className="p-3.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {t.ticketKey}
                    </td>
                    <td className="p-3.5 font-medium max-w-xs truncate">{t.title}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded border text-[10px] ${getDeptBadge(t.department)}`}>
                        {t.department}
                      </span>
                    </td>
                    <td className="p-3.5 text-[var(--wos-muted)]">
                      {t.assignee ? `${t.assignee.firstName} ${t.assignee.lastName}` : "-"}
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${getPriorityBadge(t.priority)}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="p-3.5 uppercase text-[10px] font-medium text-[var(--wos-muted)]">
                      {t.status.replace("_", " ")}
                    </td>
                    <td className="p-3.5 font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      {formatDuration(t.activeSecondsSpent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: REVIEW QUEUE */}
      {tab === "reviews" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {pendingSubmissions.length === 0 ? (
            <div className="col-span-full bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-10 text-center text-[var(--wos-muted)] text-xs">
              No pending deliverables in review queue.
            </div>
          ) : (
            pendingSubmissions.map((sub: any) => (
              <div
                key={sub._id}
                className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {sub.taskId?.ticketKey || "TASK"}
                    </span>
                    <h3 className="text-sm font-semibold mt-0.5">
                      {sub.taskId?.title || "Work Submission"}
                    </h3>
                    <p className="text-xs text-[var(--wos-muted)]">
                      {sub.submittedBy?.firstName} {sub.submittedBy?.lastName} • {sub.department}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 tabular-nums">
                    {sub.focusScoreAtSubmit}% Focus
                  </span>
                </div>

                {sub.notes && (
                  <p className="text-xs text-[var(--wos-muted)] bg-[var(--wos-input)] p-3 rounded-lg border border-[var(--wos-border)] line-clamp-3">
                    {sub.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-[var(--wos-muted)] tabular-nums">
                    Time: {formatDuration(sub.timeSpentSeconds)} • {sub.playback?.length || 0} Keyframes
                  </span>
                  <button
                    onClick={() => {
                      setReviewingSub(sub);
                      setPlaybackIdx(Math.max(0, (sub.playback?.length || 1) - 1));
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                  >
                    <Play size={12} /> Inspect & Review
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: LEAVES & WFH */}
      {tab === "leaves" && (
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {["ALL", "pending", "approved", "rejected"].map((st) => (
                <button
                  key={st}
                  onClick={() => setLeaveStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border uppercase transition ${
                    leaveStatusFilter === st
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                      : "bg-[var(--wos-surface)] text-[var(--wos-muted)] border-[var(--wos-border)]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              onClick={fetchLeavesData}
              className="px-3 py-1.5 rounded-lg bg-[var(--wos-surface)] border border-[var(--wos-border)] text-xs font-medium flex items-center gap-1.5"
            >
              <RefreshCw size={12} /> Refresh
            </button>
          </div>

          {leavesList.length === 0 ? (
            <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-10 text-center text-xs text-[var(--wos-muted)]">
              No Leave or WFH requests found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {leavesList.map((lv: any) => {
                const badge =
                  lv.status === "approved"
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                    : lv.status === "rejected"
                    ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25"
                    : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25";
                return (
                  <div
                    key={lv._id}
                    className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold">
                          {lv.userId?.firstName} {lv.userId?.lastName}
                        </div>
                        <div className="text-[11px] text-[var(--wos-muted)]">
                          {lv.department} •{" "}
                          <span className="uppercase font-semibold">
                            {lv.leaveType.replace("_", " ")}
                          </span>{" "}
                          ({lv.daysCount}d)
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border uppercase ${badge}`}
                      >
                        {lv.status}
                      </span>
                    </div>

                    <div className="text-xs font-mono text-[var(--wos-muted)]">
                      {lv.startDate}
                      {lv.endDate !== lv.startDate ? ` → ${lv.endDate}` : ""}
                    </div>
                    <p className="text-xs bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg p-2.5">
                      {lv.reason}
                    </p>

                    {lv.status === "pending" && (
                      <div className="flex gap-2 justify-end pt-1">
                        <button
                          onClick={() => handleLeaveDecision(lv._id, "rejected")}
                          className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-semibold"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleLeaveDecision(lv._id, "approved")}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                        >
                          Approve
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PAYROLL & STIPEND SUMMARY */}
      {tab === "payroll" && (
        <div className="space-y-4">
          <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <div className="text-[11px] text-[var(--wos-muted)]">Total Estimated</div>
                <div className="text-xl font-bold text-[var(--wos-text)] tabular-nums">
                  &#8377;
                  {payrollRows
                    .reduce((acc, r) => acc + (r.estimatedPayout || 0), 0)
                    .toLocaleString("en-IN")}
                </div>
              </div>
              <div className="h-8 w-px bg-[var(--wos-border)] hidden sm:block" />
              <div>
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400">Paid So Far</div>
                <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  &#8377;
                  {payrollRows
                    .filter((r) => r.payoutStatus === "paid")
                    .reduce((acc, r) => acc + (r.paidAmount || 0), 0)
                    .toLocaleString("en-IN")}
                </div>
              </div>
              <div className="h-8 w-px bg-[var(--wos-border)] hidden sm:block" />
              <div>
                <div className="text-[11px] text-amber-600 dark:text-amber-400">Pending Payout</div>
                <div className="text-xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                  &#8377;
                  {payrollRows
                    .filter((r) => r.payoutStatus !== "paid")
                    .reduce((acc, r) => acc + (r.estimatedPayout || 0), 0)
                    .toLocaleString("en-IN")}
                </div>
              </div>
              <div className="h-8 w-px bg-[var(--wos-border)] hidden sm:block" />
              <div>
                <div className="text-[11px] text-[var(--wos-muted)]">Working Days ({payrollMonth})</div>
                <div className="text-sm font-semibold tabular-nums">{workingDaysInMonth} days</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="month"
                value={payrollMonth}
                onChange={(e) => setPayrollMonth(e.target.value)}
                className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-1.5 text-xs"
              />
              <button
                onClick={handleExportPayrollCSV}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--wos-input)] hover:bg-[var(--wos-hover)] border border-[var(--wos-border)] text-xs font-medium"
                title="Full Payroll Audit Report (all statuses)"
              >
                <Download size={13} /> Audit CSV
              </button>
            </div>
          </div>

          {/* Bank Bulk NEFT / IMPS / UPI Upload Bar (Zero-Fee Free Alternative to RazorpayX) */}
          <div className="bg-[var(--wos-surface)] border border-emerald-500/25 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                  <Building2 size={14} /> Corporate Bank Bulk NEFT / IMPS / UPI Upload (&#8377;0 Gateway Fee)
                </h3>
                <p className="text-[11px] text-[var(--wos-muted)] mt-0.5">
                  {BANK_BULK_FORMATS.find((f) => f.id === bulkFormat)?.hint} — Download pending payouts file, upload in NetBanking, then click <strong>Bulk Mark Paid</strong>.
                </p>
              </div>
              <label className="flex items-center gap-1.5 text-[11px] text-[var(--wos-muted)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyVerifiedKyc}
                  onChange={(e) => setOnlyVerifiedKyc(e.target.checked)}
                  className="accent-emerald-600 rounded"
                />
                Only Verified KYC
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={bulkFormat}
                onChange={(e) => setBulkFormat(e.target.value as BankBulkFormat)}
                className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs font-medium"
              >
                {BANK_BULK_FORMATS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>

              {(bulkFormat === "sbi_bulk" || bulkFormat === "icici_cib") && (
                <input
                  value={debitAccountNo}
                  onChange={(e) => {
                    setDebitAccountNo(e.target.value);
                    if (typeof window !== "undefined") {
                      localStorage.setItem("wos_company_debit_acc", e.target.value);
                    }
                  }}
                  placeholder="Company Debit A/c No (optional)"
                  className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs font-mono w-56"
                />
              )}

              <button
                type="button"
                onClick={handleDownloadBankBulkCSV}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
              >
                <Download size={13} /> Download Bank Bulk CSV
              </button>

              <button
                type="button"
                onClick={() => {
                  const res = getEligibleBulkRows();
                  if (res.exportedRows.length === 0) {
                    toast.error("No pending payouts with Bank/UPI details found to mark paid.");
                    return;
                  }
                  setBulkPayMethod(bulkFormat === "upi_bulk" ? "upi" : "neft");
                  setShowBulkPayModal(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold transition"
              >
                <CheckCircle2 size={13} /> Bulk Mark Paid
              </button>
            </div>
          </div>

          <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--wos-input)] text-[var(--wos-muted)] uppercase text-[10px] border-b border-[var(--wos-border)]">
                  <tr>
                    <th className="p-3.5">Member</th>
                    <th className="p-3.5">Dept</th>
                    <th className="p-3.5">Base Pay</th>
                    <th className="p-3.5">Payable Days</th>
                    <th className="p-3.5">Bank / UPI (KYC)</th>
                    <th className="p-3.5">Status / UTR</th>
                    <th className="p-3.5 text-right">Net Payable &amp; Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--wos-border)]">
                  {payrollRows.map((r: any) => {
                    const isPaid = r.payoutStatus === "paid";
                    return (
                      <tr key={r.userId} className="hover:bg-[var(--wos-hover)]">
                        <td className="p-3.5">
                          <div className="font-semibold">{r.name}</div>
                          <div className="text-[10px] font-mono text-[var(--wos-subtle)]">
                            {r.employeeCode} • {r.role}
                          </div>
                        </td>
                        <td className="p-3.5">{r.department}</td>
                        <td className="p-3.5 tabular-nums">
                          <div className="flex items-center gap-1.5">
                            <span>&#8377;{r.basePay.toLocaleString("en-IN")}</span>
                            <button
                              onClick={() => {
                                setEditingCompRow(r);
                                setCompAmount(String(r.basePay || 0));
                                setCompQuota(String(r.paidLeaveQuota ?? 2));
                              }}
                              className="p-1 rounded hover:bg-[var(--wos-input)] text-emerald-500"
                              title="Set Stipend / Salary"
                            >
                              <Pencil size={11} />
                            </button>
                          </div>
                        </td>
                        <td className="p-3.5 tabular-nums">
                          {r.payableHours ?? r.totalActiveHours}h / {r.monthlyTargetHours ?? "-"}h
                          <span className="text-[10px] text-[var(--wos-subtle)]">
                            {" "}({r.payableDays}/{r.workingDaysInMonth}d)
                          </span>
                          <div className="text-[10px] text-[var(--wos-subtle)]">
                            {r.dailyTargetHours || "-"}h/day • &#8377;{r.hourlyRate ?? 0}/hr • Paid Leave {r.paidLeavesCovered}d
                          </div>
                        </td>
                        <td className="p-3.5 text-[11px] text-[var(--wos-muted)]">
                          {r.bankDetails ? (
                            <div className="space-y-1">
                              <div className="font-medium text-[var(--wos-text)]">
                                {r.bankDetails.bankName || "Bank"} •{" "}
                                <span className="font-mono">{r.bankDetails.accountNumber || "-"}</span>
                              </div>
                              <div className="text-[10px] font-mono">
                                IFSC: {r.bankDetails.ifscCode || "-"}
                                {r.bankDetails.upiId ? ` • UPI: ${r.bankDetails.upiId}` : ""}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold uppercase ${
                                    r.kycStatus === "verified"
                                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                                      : r.kycStatus === "rejected"
                                      ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25"
                                      : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25"
                                  }`}
                                >
                                  {r.kycStatus || "pending"}
                                </span>
                                {r.kycStatus !== "verified" && (
                                  <button
                                    onClick={() => handleKycDecision(r.userId, "verify")}
                                    className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                                  >
                                    Verify
                                  </button>
                                )}
                                {r.kycStatus === "pending" && (
                                  <button
                                    onClick={() => handleKycDecision(r.userId, "reject")}
                                    className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                                  >
                                    Reject
                                  </button>
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-[var(--wos-subtle)]">Not Submitted</span>
                          )}
                        </td>
                        <td className="p-3.5 text-[11px]">
                          {isPaid ? (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 uppercase">
                                <CheckCircle2 size={10} /> Paid
                              </span>
                              <div className="text-[10px] font-mono text-[var(--wos-muted)]">
                                UTR: {r.utrNumber}
                              </div>
                              {r.paidAt && (
                                <div className="text-[10px] text-[var(--wos-subtle)]">
                                  {new Date(r.paidAt).toLocaleDateString("en-IN")}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25 uppercase">
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-right tabular-nums">
                          <div className="font-bold text-emerald-600 dark:text-emerald-400 mb-1.5">
                            &#8377;{(isPaid ? r.paidAmount : r.estimatedPayout).toLocaleString("en-IN")}
                          </div>
                          {isPaid ? (
                            <button
                              onClick={() => handleRevertPending(r)}
                              className="px-2 py-1 rounded bg-[var(--wos-input)] hover:bg-[var(--wos-hover)] border border-[var(--wos-border)] text-[10px] font-medium text-[var(--wos-muted)]"
                            >
                              Revert Pending
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setPayingRow(r);
                                setPayAmount(String(r.estimatedPayout || 0));
                                setPayMethod(r.bankDetails?.accountNumber ? "bank_transfer" : "upi");
                                setPayUtr("");
                                setPayRemarks("");
                              }}
                              className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold"
                            >
                              Mark Paid
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: EOD & ATTENDANCE + OFFBOARDED HISTORY */}
      {tab === "directory" && (
        <div className="space-y-6">
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--wos-muted)]">
              Active Team EOD Reports ({liveFloor.length})
            </h3>
            {liveFloor.map((m: any) => (
              <div
                key={m._id}
                className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">
                      {m.firstName} {m.lastName}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--wos-input)] border border-[var(--wos-border)] text-[var(--wos-muted)] uppercase">
                      {m.role}
                    </span>
                    <span className="text-[10px] text-[var(--wos-subtle)]">
                      {m.workProfile?.department}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--wos-muted)] mt-1">
                    {m.session?.eodReport?.completedSummary
                      ? `EOD: ${m.session.eodReport.completedSummary}`
                      : "No EOD summary submitted today."}
                  </p>
                </div>
                <div className="text-xs text-right shrink-0 tabular-nums">
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
                    {formatDuration(m.session?.activeSeconds || 0)} Active
                  </div>
                  <div className="text-[11px] text-[var(--wos-subtle)]">
                    Focus: {m.session?.focusScore ?? 0}%
                    {(() => {
                      const overSec = computeTotalOverBreakSeconds(m.session?.breaks || []);
                      if (overSec <= 0) return null;
                      return (
                        <span className="ml-2 text-rose-600 dark:text-rose-400 font-semibold">
                          • Over-Break +{formatDuration(overSec)}
                        </span>
                      );
                    })()}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {offboardedHistory.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-[var(--wos-border)]">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--wos-muted)]">
                Offboarded / Past Employees &amp; Interns — History Preserved ({offboardedHistory.length})
              </h3>
              {offboardedHistory.map((a: any) => (
                <div
                  key={a._id}
                  className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold">
                        {a.firstName} {a.lastName}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--wos-input)] border border-[var(--wos-border)] text-[var(--wos-muted)]">
                        {a.workProfile?.employeeCode || "-"}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-500 border border-rose-500/20 uppercase">
                        Former {a.workProfile?.previousWorkRole || "Member"}
                      </span>
                      <span className="text-[10px] text-[var(--wos-subtle)]">
                        {a.workProfile?.department}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--wos-muted)] mt-1 tabular-nums">
                      Worked {a.historyStats?.daysWorked || 0} days •{" "}
                      {formatDuration(a.historyStats?.activeSeconds || 0)} total active •{" "}
                      {a.historyStats?.tasksDone || 0}/{a.historyStats?.tasksTotal || 0} tasks done
                      {a.workProfile?.offboardedAt
                        ? ` • Removed ${new Date(a.workProfile.offboardedAt).toLocaleDateString("en-IN")}`
                        : ""}
                    </p>
                  </div>
                  <button
                    onClick={() => handleReactivateMember(a)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold shrink-0"
                  >
                    <RotateCcw size={12} /> Re-Activate
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: WORKFORCE POLICY & BREAKS */}
      {tab === "policy" && (
        <WorkPolicyManager
          initialPolicy={data?.policy || null}
          onSaved={(updatedPolicy) => {
            setData((prev: any) => (prev ? { ...prev, policy: updatedPolicy } : prev));
            fetchPayrollData();
          }}
        />
      )}

      {/* MODAL: ASSIGN TICKET */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateTask}
            className="bg-[var(--wos-surface)] border border-[var(--wos-border-strong)] rounded-xl p-5 max-w-lg w-full space-y-3.5 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--wos-border)] pb-3">
              <h3 className="text-sm font-semibold">Assign Sprint Ticket</h3>
              <button
                type="button"
                onClick={() => setShowTaskModal(false)}
                className="text-[var(--wos-muted)] hover:text-[var(--wos-text)] text-xs"
              >
                Close
              </button>
            </div>

            <input
              required
              placeholder="Ticket Title"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-500/50"
            />

            <textarea
              rows={3}
              placeholder="Description & deliverables..."
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-500/50"
            />

            <div className="grid grid-cols-2 gap-3">
              <select
                value={taskForm.department}
                onChange={(e) => setTaskForm({ ...taskForm, department: e.target.value })}
                className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              >
                {DEPARTMENT_LIST.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={taskForm.taskType}
                onChange={(e) => setTaskForm({ ...taskForm, taskType: e.target.value })}
                className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              >
                <option value="code">Code / Engineering</option>
                <option value="design">Design / UI-UX</option>
                <option value="marketing">Marketing / Growth</option>
                <option value="sales">Sales / Outreach</option>
                <option value="content">Content / Video</option>
                <option value="operations">Operations</option>
                <option value="hr">HR / People</option>
                <option value="general">General Deliverable</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <select
                required
                value={taskForm.assigneeId}
                onChange={(e) => setTaskForm({ ...taskForm, assigneeId: e.target.value })}
                className="col-span-2 bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              >
                <option value="">Select Assignee...</option>
                {liveFloor.map((m: any) => (
                  <option key={m._id} value={m._id}>
                    {m.firstName} {m.lastName} ({m.workProfile?.department} - {m.role})
                  </option>
                ))}
              </select>

              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              >
                <option value="P0">P0 Critical</option>
                <option value="P1">P1 High</option>
                <option value="P2">P2 Normal</option>
                <option value="P3">P3 Low</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              />
              <input
                type="number"
                min={15}
                value={taskForm.estimatedMinutes}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, estimatedMinutes: Number(e.target.value) })
                }
                placeholder="Est. minutes"
                className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] text-[var(--wos-muted)] block mb-1">
                Checklist (one per line)
              </label>
              <textarea
                rows={3}
                value={taskForm.checklistText}
                onChange={(e) => setTaskForm({ ...taskForm, checklistText: e.target.value })}
                className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={creatingTask}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
            >
              {creatingTask ? "Assigning..." : "Create & Assign Ticket"}
            </button>
          </form>
        </div>
      )}

      {/* MODAL: ONBOARD MEMBER */}
      {showMemberModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAssignMember}
            className="bg-[var(--wos-surface)] border border-[var(--wos-border-strong)] rounded-xl p-5 max-w-md w-full space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--wos-border)] pb-3">
              <h3 className="text-sm font-semibold">Onboard to Workforce OS</h3>
              <button
                type="button"
                onClick={() => setShowMemberModal(false)}
                className="text-[var(--wos-muted)] hover:text-[var(--wos-text)] text-xs"
              >
                Close
              </button>
            </div>

            <select
              required
              value={memberForm.targetUserId}
              onChange={(e) => setMemberForm({ ...memberForm, targetUserId: e.target.value })}
              className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
            >
              <option value="">Select Registered User...</option>
              {candidates.map((u: any) => (
                <option key={u._id} value={u._id}>
                  {u.firstName} {u.lastName} ({u.email}) — [{u.role}]
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-3">
              <select
                value={memberForm.role}
                onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              >
                <option value="intern">Intern</option>
                <option value="employee">Employee</option>
                <option value="manager">Manager / Team Lead</option>
              </select>

              <select
                value={memberForm.department}
                onChange={(e) => setMemberForm({ ...memberForm, department: e.target.value })}
                className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              >
                {DEPARTMENT_LIST.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <input
              placeholder="Designation (e.g., Full Stack Intern)"
              value={memberForm.designation}
              onChange={(e) => setMemberForm({ ...memberForm, designation: e.target.value })}
              className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
            />

            <input
              placeholder="Login ID (optional, e.g., WBR-INT-101 — auto-generated if blank)"
              value={memberForm.employeeCode}
              onChange={(e) =>
                setMemberForm({ ...memberForm, employeeCode: e.target.value.toUpperCase() })
              }
              className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs font-mono"
            />

            <input
              type="number"
              min={0}
              placeholder="Monthly Stipend / Salary in ₹ (optional, e.g. 8000)"
              value={memberForm.monthlyStipendOrSalary}
              onChange={(e) =>
                setMemberForm({ ...memberForm, monthlyStipendOrSalary: e.target.value })
              }
              className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
            />

            <button
              type="submit"
              disabled={assigningMember}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
            >
              {assigningMember ? "Onboarding..." : "Grant Workforce Access"}
            </button>
          </form>
        </div>
      )}

      {/* MODAL: REVIEW & PLAYBACK */}
      {reviewingSub && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--wos-surface)] border border-[var(--wos-border-strong)] rounded-xl p-5 max-w-3xl w-full space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-start justify-between gap-2 border-b border-[var(--wos-border)] pb-3">
              <div>
                <span className="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {reviewingSub.taskId?.ticketKey}
                </span>
                <h3 className="text-base font-semibold">{reviewingSub.taskId?.title}</h3>
                <p className="text-xs text-[var(--wos-muted)]">
                  {reviewingSub.submittedBy?.firstName} {reviewingSub.submittedBy?.lastName} •
                  Focus {reviewingSub.focusScoreAtSubmit}% • Time{" "}
                  {formatDuration(reviewingSub.timeSpentSeconds)}
                </p>
              </div>
              <button
                onClick={() => setReviewingSub(null)}
                className="text-[var(--wos-muted)] hover:text-[var(--wos-text)] text-xs"
              >
                Close
              </button>
            </div>

            {reviewingSub.deliverableUrl && (
              <a
                href={reviewingSub.deliverableUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                <ExternalLink size={13} /> {reviewingSub.deliverableUrl}
              </a>
            )}

            {reviewingSub.attachments?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {reviewingSub.attachments.map((a: any, i: number) => (
                  <a
                    key={i}
                    href={a.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-md bg-[var(--wos-input)] border border-[var(--wos-border)] text-xs text-emerald-600 dark:text-emerald-400"
                  >
                    {a.name}
                  </a>
                ))}
              </div>
            )}

            {reviewingSub.playback?.length > 0 && (
              <div className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    Work Replay (Keyframe {playbackIdx + 1}/{reviewingSub.playback.length})
                  </span>
                  <span className="text-[var(--wos-muted)] font-mono">
                    {formatDuration(reviewingSub.playback[playbackIdx]?.offsetSeconds || 0)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={reviewingSub.playback.length - 1}
                  value={playbackIdx}
                  onChange={(e) => setPlaybackIdx(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
                <pre className="text-[11px] font-mono bg-[var(--wos-surface)] border border-[var(--wos-border)] p-3 rounded-md max-h-56 overflow-auto whitespace-pre-wrap">
                  {reviewingSub.playback[playbackIdx]?.content || "(Empty snapshot)"}
                </pre>
              </div>
            )}

            {!reviewingSub.playback?.length && reviewingSub.notes && (
              <div className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg p-4 text-xs whitespace-pre-wrap">
                {reviewingSub.notes}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
              <div className="sm:col-span-3">
                <input
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Reviewer feedback or rework notes..."
                  className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div className="flex items-center gap-1 justify-end">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReviewRating(r)}
                    className={`p-1 ${r <= reviewRating ? "text-amber-500" : "text-[var(--wos-subtle)]"}`}
                  >
                    <Star size={14} fill={r <= reviewRating ? "currentColor" : "none"} />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 justify-end">
              <button
                disabled={submittingReview}
                onClick={() => handleReviewDecision("changes_requested")}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-amber-600 dark:text-amber-400 text-xs font-semibold"
              >
                <XCircle size={13} /> Request Changes
              </button>
              <button
                disabled={submittingReview}
                onClick={() => handleReviewDecision("approved")}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
              >
                <CheckCircle2 size={13} /> Approve &amp; Award XP
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BULK MARK PAYOUTS PAID AFTER BANK UPLOAD */}
      {showBulkPayModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          {(() => {
            const batch = getEligibleBulkRows();
            return (
              <form
                onSubmit={handleConfirmBulkPay}
                className="bg-[var(--wos-surface)] border border-[var(--wos-border-strong)] rounded-xl p-5 max-w-md w-full space-y-3.5 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-[var(--wos-border)] pb-2.5">
                  <div>
                    <h3 className="text-sm font-semibold">Bulk Mark Pending Payouts Paid</h3>
                    <p className="text-[11px] text-[var(--wos-muted)]">
                      {batch.exportedRows.length} members • Total &#8377;
                      {batch.totalAmount.toLocaleString("en-IN")} ({payrollMonth})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowBulkPayModal(false)}
                    className="text-xs text-[var(--wos-muted)]"
                  >
                    Close
                  </button>
                </div>

                <div className="max-h-36 overflow-y-auto rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)] p-2.5 space-y-1 text-[11px]">
                  {batch.exportedRows.map((r: any) => (
                    <div key={r.userId} className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium">
                        {r.name} ({r.employeeCode})
                      </span>
                      <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                        &#8377;{Math.round(Number(r.estimatedPayout) || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Payment Mode *</label>
                  <select
                    value={bulkPayMethod}
                    onChange={(e) => setBulkPayMethod(e.target.value)}
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="neft">NEFT Bulk</option>
                    <option value="imps">IMPS</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="upi">UPI</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Bank Batch Reference / UTR ID *
                  </label>
                  <input
                    required
                    value={bulkPayUtr}
                    onChange={(e) => setBulkPayUtr(e.target.value)}
                    placeholder="e.g. SBI-NEFT-BATCH-0712"
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Batch Note (Optional)</label>
                  <input
                    value={bulkPayRemarks}
                    onChange={(e) => setBulkPayRemarks(e.target.value)}
                    placeholder="e.g. Monthly payroll batch processed"
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingBulkPay}
                  className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  {savingBulkPay ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={13} />
                  )}
                  {savingBulkPay
                    ? "Updating & Emailing..."
                    : `Mark ${batch.exportedRows.length} Paid & Send Emails`}
                </button>
              </form>
            );
          })()}
        </div>
      )}

      {/* MODAL: MARK PAYOUT PAID + UTR */}
      {payingRow && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleMarkPaid}
            className="bg-[var(--wos-surface)] border border-[var(--wos-border-strong)] rounded-xl p-5 max-w-md w-full space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--wos-border)] pb-2.5">
              <div>
                <h3 className="text-sm font-semibold">
                  Mark {payingRow.role === "intern" ? "Stipend" : "Salary"} Paid
                </h3>
                <p className="text-[11px] text-[var(--wos-muted)]">
                  {payingRow.name} ({payingRow.employeeCode}) • {payingRow.month || payrollMonth}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayingRow(null)}
                className="text-xs text-[var(--wos-muted)]"
              >
                Close
              </button>
            </div>

            {payingRow.bankDetails && (
              <div className="p-3 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)] text-[11px] space-y-1">
                <div className="font-semibold text-[var(--wos-text)]">
                  {payingRow.bankDetails.accountHolderName} — {payingRow.bankDetails.bankName}
                </div>
                <div className="font-mono text-[var(--wos-muted)]">
                  Ac: {payingRow.bankDetails.accountNumber} • IFSC: {payingRow.bankDetails.ifscCode}
                </div>
                {payingRow.bankDetails.upiId && (
                  <div className="font-mono text-emerald-600 dark:text-emerald-400">
                    UPI: {payingRow.bankDetails.upiId}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Paid Amount (&#8377;) *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Payment Mode *</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
                >
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="neft">NEFT</option>
                  <option value="imps">IMPS</option>
                  <option value="upi">UPI</option>
                  <option value="cash">Cash</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                UTR / Transaction Reference ID *
              </label>
              <input
                required
                value={payUtr}
                onChange={(e) => setPayUtr(e.target.value)}
                placeholder="e.g. UTR431900123456 or UPI Ref"
                className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Remarks (Optional)</label>
              <input
                value={payRemarks}
                onChange={(e) => setPayRemarks(e.target.value)}
                placeholder="e.g. November stipend + performance bonus"
                className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={savingPayout}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              {savingPayout ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
              {savingPayout ? "Saving & Emailing..." : "Confirm Paid & Email Member"}
            </button>
          </form>
        </div>
      )}

      {/* MODAL: SET STIPEND / SALARY */}
      {editingCompRow && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCompensation}
            className="bg-[var(--wos-surface)] border border-[var(--wos-border-strong)] rounded-xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--wos-border)] pb-2.5">
              <h3 className="text-sm font-semibold">Set Monthly Compensation</h3>
              <button
                type="button"
                onClick={() => setEditingCompRow(null)}
                className="text-xs text-[var(--wos-muted)]"
              >
                Close
              </button>
            </div>
            <div className="text-xs text-[var(--wos-muted)]">
              {editingCompRow.name} ({editingCompRow.employeeCode})
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Monthly Stipend / Salary (&#8377;)</label>
              <input
                type="number"
                min={0}
                required
                value={compAmount}
                onChange={(e) => setCompAmount(e.target.value)}
                className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Paid Leave Quota / Month (Days)</label>
              <input
                type="number"
                min={0}
                max={15}
                required
                value={compQuota}
                onChange={(e) => setCompQuota(e.target.value)}
                className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={savingComp}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              {savingComp ? "Saving..." : "Save Compensation"}
            </button>
          </form>
        </div>
      )}

      {/* MODAL: CONFIRM OFFBOARD (PRESERVES HISTORY) */}
      {confirmOffboard && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--wos-surface)] border border-[var(--wos-border-strong)] rounded-xl p-5 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-2 border-b border-[var(--wos-border)] pb-3">
              <div>
                <h3 className="text-sm font-semibold text-rose-500">
                  Remove from Active Workforce?
                </h3>
                <p className="text-xs text-[var(--wos-muted)] mt-0.5">
                  {confirmOffboard.firstName} {confirmOffboard.lastName} (
                  {confirmOffboard.workProfile?.employeeCode || confirmOffboard.role})
                </p>
              </div>
              <button
                onClick={() => setConfirmOffboard(null)}
                className="text-xs text-[var(--wos-muted)]"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-[var(--wos-muted)] leading-relaxed">
              This will revoke their access to <code className="text-[var(--wos-text)]">/work-os</code> and convert their account back to a normal user, while keeping <strong>all attendance logs, sprint tasks, submissions, leaves, and payroll history</strong> safely archived.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmOffboard(null)}
                className="px-3.5 py-2 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)] text-xs font-medium"
              >
                Cancel
              </button>
              <button
                disabled={offboarding}
                onClick={handleOffboardMember}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
              >
                {offboarding ? "Removing..." : "Remove & Preserve History"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

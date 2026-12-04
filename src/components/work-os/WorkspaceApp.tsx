"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Code2,
  FileText,
  Upload,
  CheckSquare,
  Send,
  Save,
  Link as LinkIcon,
  Paperclip,
  Loader2,
  ShieldCheck,
  Clock,
  FolderKanban,
} from "lucide-react";
import { toast } from "sonner";
import {
  WorkTaskItem,
  WorkSessionItem,
  formatDuration,
  getDeptBadge,
  getPriorityBadge,
} from "./types";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-[340px] flex items-center justify-center bg-[var(--wos-input)] text-[var(--wos-muted)] text-xs">
      Initializing Code Editor...
    </div>
  ),
});

interface WorkspaceAppProps {
  task: WorkTaskItem | null;
  session: WorkSessionItem | null;
  ecoMode: boolean;
  isLight: boolean;
  onTaskUpdated: (task: WorkTaskItem) => void;
  onSelectTaskPrompt: () => void;
}

export function WorkspaceApp({
  task,
  session,
  ecoMode,
  isLight,
  onTaskUpdated,
  onSelectTaskPrompt,
}: WorkspaceAppProps) {
  const [studioMode, setStudioMode] = useState<"deliverable" | "code">("deliverable");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("typescript");
  const [notes, setNotes] = useState("");
  const [deliverableUrl, setDeliverableUrl] = useState("");
  const [attachments, setAttachments] = useState<{ name: string; url: string }[]>([]);
  const [checklist, setChecklist] = useState<{ id: string; text: string; done: boolean }[]>([]);
  const [savingDraft, setSavingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const playbackRef = useRef<{ offsetSeconds: number; content: string }[]>([]);
  const startTsRef = useRef<number>(Date.now());
  const lastSnapRef = useRef<string>("");
  const loadedTaskIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!task || loadedTaskIdRef.current === task._id) return;
    loadedTaskIdRef.current = task._id;
    setStudioMode(task.taskType === "code" ? "code" : "deliverable");
    setCode(task.workspaceDraft?.code || "");
    setLanguage(task.workspaceDraft?.language || "typescript");
    setNotes(task.workspaceDraft?.notes || "");
    setDeliverableUrl(task.workspaceDraft?.deliverableUrl || "");
    setAttachments(task.workspaceDraft?.attachments || []);
    setChecklist(task.checklist || []);
    playbackRef.current = [];
    startTsRef.current = Date.now();
    lastSnapRef.current = task.workspaceDraft?.code || task.workspaceDraft?.notes || "";
  }, [task]);

  useEffect(() => {
    if (!task?._id) return;
    const interval = setInterval(() => {
      const currentContent = studioMode === "code" ? code : notes;
      if (currentContent && currentContent !== lastSnapRef.current) {
        lastSnapRef.current = currentContent;
        const offsetSeconds = Math.floor((Date.now() - startTsRef.current) / 1000);
        playbackRef.current = [
          ...playbackRef.current.slice(-39),
          { offsetSeconds, content: currentContent.slice(0, 12000) },
        ];
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [task?._id, studioMode, code, notes]);

  if (!task) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-8 text-center">
        <div className="w-11 h-11 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mb-3 text-emerald-500">
          <FolderKanban size={20} />
        </div>
        <h3 className="text-sm font-semibold mb-1">No Ticket Active</h3>
        <p className="text-xs text-[var(--wos-muted)] max-w-sm mb-4">
          Select any assigned ticket from the Sprint Board to launch the studio and record active work time.
        </p>
        <button
          onClick={onSelectTaskPrompt}
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
        >
          Go to Task Board
        </button>
      </div>
    );
  }

  const handleToggleChecklist = async (itemId: string) => {
    const updated = checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c));
    setChecklist(updated);
    try {
      const res = await fetch(`/api/work-os/tasks/${task._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checklist: updated }),
      });
      if (res.ok) {
        const data = await res.json();
        onTaskUpdated(data.task);
      }
    } catch {
      // silent
    }
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    try {
      const res = await fetch(`/api/work-os/tasks/${task._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceDraft: { code, language, notes, deliverableUrl, attachments },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        onTaskUpdated(data.task);
        toast.success("Draft saved");
      } else {
        toast.error(data.error || "Failed to save draft");
      }
    } catch {
      toast.error("Network error saving draft");
    } finally {
      setSavingDraft(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload/file", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setAttachments((prev) => [...prev, { name: file.name, url: data.url }]);
        toast.success(`Uploaded ${file.name}`);
      } else {
        toast.error(data.error || "Upload failed");
      }
    } catch {
      toast.error("File upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitForReview = async () => {
    if (!notes.trim() && !code.trim() && !deliverableUrl.trim() && attachments.length === 0) {
      toast.error("Add work notes, code, deliverable link, or attachment before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const finalSnapshot = studioMode === "code" ? code : notes;
      const finalPlayback = [
        ...playbackRef.current,
        {
          offsetSeconds: Math.floor((Date.now() - startTsRef.current) / 1000),
          content: (finalSnapshot || deliverableUrl).slice(0, 12000),
        },
      ];

      const res = await fetch("/api/work-os/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: task._id,
          deliverableType:
            studioMode === "code"
              ? "code"
              : attachments.length > 0
              ? "file"
              : deliverableUrl
              ? "link"
              : "report",
          deliverableUrl,
          codeSnapshot: code,
          notes,
          attachments,
          playback: finalPlayback,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        onTaskUpdated(data.task);
        toast.success("Submitted for Manager Review.");
      } else {
        toast.error(data.error || "Submission failed");
      }
    } catch {
      toast.error("Network error submitting work");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              {task.ticketKey}
            </span>
            <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${getDeptBadge(task.department)}`}>
              {task.department}
            </span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${getPriorityBadge(task.priority)}`}>
              {task.priority}
            </span>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-[var(--wos-input)] text-[var(--wos-muted)] border border-[var(--wos-border)] uppercase">
              {task.status.replace("_", " ")}
            </span>
          </div>
          <h2 className="text-base font-semibold">{task.title}</h2>
          {task.description && <p className="text-xs text-[var(--wos-muted)]">{task.description}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium tabular-nums">
            <ShieldCheck size={13} />
            <span>Focus {session?.focusScore ?? 100}%</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)] text-xs font-mono tabular-nums">
            <Clock size={13} className="text-emerald-500" />
            <span>{formatDuration(task.activeSecondsSpent)}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
        <div className="lg:col-span-4 flex flex-col gap-4 bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-4 overflow-y-auto">
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--wos-muted)] flex items-center gap-2 mb-3">
              <CheckSquare size={13} className="text-emerald-500" /> Checklist
            </h3>
            {checklist.length === 0 ? (
              <p className="text-xs text-[var(--wos-subtle)]">No checklist items.</p>
            ) : (
              <div className="space-y-1.5">
                {checklist.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)] hover:border-emerald-500/35 cursor-pointer transition"
                  >
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => handleToggleChecklist(item.id)}
                      className="mt-0.5 rounded accent-emerald-600"
                    />
                    <span
                      className={`text-xs ${
                        item.done ? "line-through text-[var(--wos-subtle)]" : ""
                      }`}
                    >
                      {item.text}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-[var(--wos-border)] pt-4 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--wos-muted)] flex items-center gap-2">
              <LinkIcon size={13} className="text-emerald-500" /> Links & Assets
            </h3>
            <input
              value={deliverableUrl}
              onChange={(e) => setDeliverableUrl(e.target.value)}
              placeholder="PR / Figma / Sheet / Doc URL"
              className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs placeholder:text-[var(--wos-subtle)] focus:outline-none focus:border-emerald-500/50"
            />

            <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dashed border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-medium cursor-pointer transition">
              {uploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
              <span>{uploading ? "Uploading..." : "Upload File"}</span>
              <input type="file" onChange={handleFileUpload} className="hidden" />
            </label>

            {attachments.length > 0 && (
              <div className="space-y-1.5">
                {attachments.map((att, idx) => (
                  <a
                    key={idx}
                    href={att.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 hover:underline bg-[var(--wos-input)] px-2.5 py-1.5 rounded-md border border-[var(--wos-border)] truncate"
                  >
                    <Paperclip size={12} className="shrink-0" />
                    <span className="truncate">{att.name}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-3.5 sm:p-4 min-h-[400px]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--wos-border)]">
            <div className="flex items-center gap-1 bg-[var(--wos-input)] p-1 rounded-lg border border-[var(--wos-border)]">
              <button
                onClick={() => setStudioMode("deliverable")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                  studioMode === "deliverable"
                    ? "bg-emerald-600 text-white"
                    : "text-[var(--wos-muted)] hover:text-[var(--wos-text)]"
                }`}
              >
                <FileText size={13} /> Notes & Report
              </button>
              <button
                onClick={() => setStudioMode("code")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                  studioMode === "code"
                    ? "bg-emerald-600 text-white"
                    : "text-[var(--wos-muted)] hover:text-[var(--wos-text)]"
                }`}
              >
                <Code2 size={13} /> Code Editor
              </button>
            </div>

            {studioMode === "code" && (
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-2.5 py-1 text-xs"
              >
                <option value="typescript">TypeScript</option>
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="html">HTML</option>
                <option value="css">CSS</option>
                <option value="json">JSON</option>
              </select>
            )}
          </div>

          <div className="h-[300px] sm:h-[340px] lg:h-auto lg:flex-1 lg:min-h-[280px] rounded-lg overflow-hidden border border-[var(--wos-border)] bg-[var(--wos-input)]">
            {studioMode === "code" ? (
              <MonacoEditor
                height="100%"
                language={language}
                theme={isLight ? "vs" : "vs-dark"}
                value={code}
                onChange={(val) => setCode(val || "")}
                options={{
                  minimap: { enabled: !ecoMode },
                  fontSize: 13,
                  wordWrap: "on",
                  automaticLayout: true,
                }}
              />
            ) : (
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Document your work progress, deliverables, campaign metrics, or task notes..."
                className="w-full h-full min-h-[280px] bg-transparent p-4 text-sm placeholder:text-[var(--wos-subtle)] focus:outline-none resize-none selectable"
              />
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 mt-3 border-t border-[var(--wos-border)]">
            <span className="text-[11px] text-[var(--wos-subtle)]">
              {ecoMode ? "Eco Keyframes: 30s diff capture active" : "Standard capture active"}
            </span>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleSaveDraft}
                disabled={savingDraft}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-lg bg-[var(--wos-hover)] hover:bg-[var(--wos-input)] border border-[var(--wos-border)] text-xs font-medium transition disabled:opacity-50"
              >
                {savingDraft ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                Save Draft
              </button>
              <button
                onClick={handleSubmitForReview}
                disabled={submitting || task.status === "done"}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition disabled:opacity-50"
              >
                {submitting ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                {task.status === "in_review" ? "Resubmit" : "Submit for Review"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

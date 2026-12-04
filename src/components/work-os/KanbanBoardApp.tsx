"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Play,
  AlertTriangle,
  Search,
  ArrowUpRight,
  LayoutList,
  Columns3,
} from "lucide-react";
import {
  WorkTaskItem,
  formatDuration,
  getDeptBadge,
  getPriorityBadge,
} from "./types";

interface KanbanBoardAppProps {
  tasks: WorkTaskItem[];
  activeTaskId: string | null;
  onOpenTask: (task: WorkTaskItem) => void;
  onUpdateStatus: (taskId: string, status: WorkTaskItem["status"]) => Promise<void>;
  departmentFilter: string;
}

const COLUMNS: { id: WorkTaskItem["status"]; label: string; dot: string }[] = [
  { id: "todo", label: "To Do", dot: "bg-zinc-400" },
  { id: "in_progress", label: "In Progress", dot: "bg-emerald-500" },
  { id: "changes_requested", label: "Rework", dot: "bg-amber-500" },
  { id: "in_review", label: "In Review", dot: "bg-teal-500" },
  { id: "done", label: "Done", dot: "bg-green-600" },
];

export function KanbanBoardApp({
  tasks,
  activeTaskId,
  onOpenTask,
  onUpdateStatus,
}: KanbanBoardAppProps) {
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"board" | "list">("board");

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      !search.trim() ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.ticketKey.toLowerCase().includes(search.toLowerCase()) ||
      t.department.toLowerCase().includes(search.toLowerCase());
    const matchesPriority = priorityFilter === "ALL" || t.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Compact Sprint Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          {
            label: "To Do / Rework",
            count: tasks.filter((t) => t.status === "todo" || t.status === "changes_requested").length,
            accent: "text-[var(--wos-text)]",
          },
          {
            label: "In Progress",
            count: tasks.filter((t) => t.status === "in_progress").length,
            accent: "text-emerald-600 dark:text-emerald-400",
          },
          {
            label: "In Review",
            count: tasks.filter((t) => t.status === "in_review").length,
            accent: "text-amber-600 dark:text-amber-400",
          },
          {
            label: "Completed",
            count: tasks.filter((t) => t.status === "done").length,
            accent: "text-emerald-600 dark:text-emerald-400",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl px-3.5 py-2.5 flex items-center justify-between"
          >
            <span className="text-[11px] font-medium text-[var(--wos-muted)]">{stat.label}</span>
            <span className={`text-base font-semibold tabular-nums ${stat.accent}`}>
              {stat.count}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-3.5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-semibold">Assigned Sprint Tickets</h2>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 tabular-nums">
              {tasks.length}
            </span>
          </div>
          <p className="text-xs text-[var(--wos-muted)] mt-0.5">
            Start a ticket to open its studio workspace and log verified hours.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-52">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--wos-subtle)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tickets..."
              className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg pl-8 pr-3 py-1.5 text-xs placeholder:text-[var(--wos-subtle)] focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-emerald-500/50"
          >
            <option value="ALL">All Priorities</option>
            <option value="P0">P0 Critical</option>
            <option value="P1">P1 High</option>
            <option value="P2">P2 Normal</option>
            <option value="P3">P3 Low</option>
          </select>

          <div className="flex items-center bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg p-0.5">
            <button
              onClick={() => setViewMode("board")}
              className={`p-1.5 rounded-md transition ${
                viewMode === "board"
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                  : "text-[var(--wos-muted)] hover:text-[var(--wos-text)]"
              }`}
              title="Board View"
            >
              <Columns3 size={14} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-md transition ${
                viewMode === "list"
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                  : "text-[var(--wos-muted)] hover:text-[var(--wos-text)]"
              }`}
              title="List View"
            >
              <LayoutList size={14} />
            </button>
          </div>
        </div>
      </div>

      {viewMode === "board" ? (
        <div className="flex-1 overflow-x-auto pb-2 wos-no-scrollbar snap-x snap-mandatory md:snap-none">
          <div className="flex md:grid md:grid-cols-2 xl:grid-cols-5 gap-3 min-w-0">
            {COLUMNS.map((col) => {
              const colTasks = filteredTasks.filter((t) => t.status === col.id);
              return (
                <div
                  key={col.id}
                  className="flex flex-col bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-2.5 min-h-[260px] w-[84vw] max-w-[330px] shrink-0 snap-center md:w-auto md:max-w-none md:shrink"
                >
                  <div className="flex items-center justify-between mb-2.5 px-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--wos-muted)]">
                        {col.label}
                      </span>
                    </div>
                    <span className="text-[11px] text-[var(--wos-subtle)] tabular-nums">
                      {colTasks.length}
                    </span>
                  </div>

                  <div className="space-y-2 flex-1 overflow-y-auto">
                    {colTasks.length === 0 ? (
                      <div className="border border-dashed border-[var(--wos-border)] rounded-lg p-4 text-center text-[11px] text-[var(--wos-subtle)]">
                        Empty
                      </div>
                    ) : (
                      colTasks.map((task) => {
                        const isActive = activeTaskId === task._id;
                        const doneChecks = task.checklist?.filter((c) => c.done).length || 0;
                        const totalChecks = task.checklist?.length || 0;
                        const due = new Date(task.dueDate);
                        const isOverdue = task.status !== "done" && due.getTime() < Date.now();

                        return (
                          <div
                            key={task._id}
                            className={`rounded-lg p-3 border transition ${
                              isActive
                                ? "bg-emerald-500/5 border-emerald-500/45"
                                : "bg-[var(--wos-surface-2)] border-[var(--wos-border)] hover:border-emerald-500/35"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5 mb-2">
                              <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                                {task.ticketKey}
                              </span>
                              <div className="flex items-center gap-1">
                                <span
                                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${getPriorityBadge(
                                    task.priority
                                  )}`}
                                >
                                  {task.priority}
                                </span>
                                <span
                                  className={`text-[10px] px-1.5 py-0.5 rounded border ${getDeptBadge(
                                    task.department
                                  )}`}
                                >
                                  {task.department}
                                </span>
                              </div>
                            </div>

                            <h3 className="text-xs font-medium leading-snug mb-1.5 line-clamp-2">
                              {task.title}
                            </h3>

                            {task.description && (
                              <p className="text-[11px] text-[var(--wos-muted)] line-clamp-2 mb-2.5">
                                {task.description}
                              </p>
                            )}

                            <div className="flex items-center justify-between text-[10px] text-[var(--wos-muted)] mb-2.5 tabular-nums">
                              <span className={`flex items-center gap-1 ${isOverdue ? "text-rose-500" : ""}`}>
                                {isOverdue ? <AlertTriangle size={10} /> : <Clock size={10} />}
                                {due.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                              </span>
                              {totalChecks > 0 && (
                                <span className="flex items-center gap-1">
                                  <CheckCircle2 size={10} className="text-emerald-500" />
                                  {doneChecks}/{totalChecks}
                                </span>
                              )}
                              <span className="font-mono">
                                {formatDuration(task.activeSecondsSpent)}
                              </span>
                            </div>

                            {task.status === "todo" || task.status === "changes_requested" ? (
                              <button
                                onClick={async () => {
                                  await onUpdateStatus(task._id, "in_progress");
                                  onOpenTask({ ...task, status: "in_progress" });
                                }}
                                className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition"
                              >
                                <Play size={11} /> Start Work
                              </button>
                            ) : (
                              <button
                                onClick={() => onOpenTask(task)}
                                className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-[var(--wos-hover)] hover:bg-emerald-500/10 border border-[var(--wos-border)] text-[11px] font-medium transition"
                              >
                                Open Studio <ArrowUpRight size={11} />
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--wos-input)] text-[var(--wos-muted)] border-b border-[var(--wos-border)] text-[11px] uppercase">
                <tr>
                  <th className="p-3">Ticket</th>
                  <th className="p-3">Title</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Logged</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--wos-border)]">
                {filteredTasks.map((task) => (
                  <tr key={task._id} className="hover:bg-[var(--wos-hover)]">
                    <td className="p-3 font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                      {task.ticketKey}
                    </td>
                    <td className="p-3 font-medium">{task.title}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded border text-[10px] ${getDeptBadge(task.department)}`}>
                        {task.department}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${getPriorityBadge(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="p-3 uppercase text-[10px] text-[var(--wos-muted)]">
                      {task.status.replace("_", " ")}
                    </td>
                    <td className="p-3 font-mono tabular-nums text-[var(--wos-muted)]">
                      {formatDuration(task.activeSecondsSpent)}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => onOpenTask(task)}
                        className="px-2.5 py-1 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

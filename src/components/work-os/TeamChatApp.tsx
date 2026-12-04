"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Hash, Send, Video, MessageSquare, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { WorkUser, DEPARTMENT_LIST } from "./types";

interface TeamChatAppProps {
  user: WorkUser;
  ecoMode: boolean;
}

export function TeamChatApp({ user, ecoMode }: TeamChatAppProps) {
  const userDeptChannel = (user.workProfile?.department || "General").toLowerCase();
  const [channel, setChannel] = useState<string>("general");
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const channels = [
    "general",
    userDeptChannel,
    ...DEPARTMENT_LIST.map((d) => d.toLowerCase()).filter(
      (d) => d !== "general" && d !== userDeptChannel
    ),
  ].filter((v, i, a) => a.indexOf(v) === i);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/work-os/messages?channel=${encodeURIComponent(channel)}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [channel]);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(() => {
      if (!document.hidden) fetchMessages();
    }, ecoMode ? 45000 : 20000);
    return () => clearInterval(interval);
  }, [fetchMessages, ecoMode]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const res = await fetch("/api/work-os/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, text }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessages((prev) => [...prev, data.message]);
        setText("");
      } else {
        toast.error(data.error || "Failed to send");
      }
    } catch {
      toast.error("Failed to send message");
    }
  };

  const handleStartHuddle = async () => {
    const roomName = `webory-${channel}-${Math.floor(1000 + Math.random() * 9000)}`;
    const huddleUrl = `https://meet.jit.si/${roomName}`;
    try {
      await fetch("/api/work-os/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          text: `Started a team huddle for #${channel}`,
          huddleRoom: huddleUrl,
        }),
      });
      fetchMessages();
      window.open(huddleUrl, "_blank", "noopener,noreferrer");
    } catch {
      toast.error("Could not start huddle");
    }
  };

  return (
    <div className="h-full grid grid-cols-1 md:grid-cols-12 gap-4">
      <div className="md:col-span-3 bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-3 flex flex-col">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--wos-subtle)] px-2 mb-2">
          Channels
        </div>
        <div className="flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto pb-1 wos-no-scrollbar">
          {channels.map((ch) => (
            <button
              key={ch}
              onClick={() => setChannel(ch)}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                channel === ch
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25"
                  : "text-[var(--wos-muted)] hover:text-[var(--wos-text)] hover:bg-[var(--wos-hover)] border border-transparent"
              }`}
            >
              <Hash size={13} className="shrink-0 opacity-75" />
              <span className="capitalize">{ch}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="md:col-span-9 bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl flex flex-col min-h-[55dvh] md:min-h-[400px]">
        <div className="px-4 py-3 border-b border-[var(--wos-border)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Hash size={15} className="text-emerald-500" />
            <h3 className="text-sm font-semibold capitalize">{channel}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchMessages}
              className="p-1.5 rounded-lg bg-[var(--wos-input)] hover:bg-[var(--wos-hover)] border border-[var(--wos-border)] text-[var(--wos-muted)]"
              title="Refresh"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            </button>
            <button
              onClick={handleStartHuddle}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold transition"
            >
              <Video size={13} /> Start Huddle
            </button>
          </div>
        </div>

        <div className="flex-1 p-4 space-y-2.5 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-[var(--wos-subtle)] text-xs py-12">
              <MessageSquare size={22} className="mb-2 opacity-50" />
              No messages in #{channel} yet.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m._id}
                className={`p-3 rounded-lg border ${
                  m.isAnnouncement
                    ? "bg-emerald-500/10 border-emerald-500/25"
                    : "bg-[var(--wos-input)] border-[var(--wos-border)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold">{m.senderName}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--wos-surface)] border border-[var(--wos-border)] text-[var(--wos-muted)] uppercase">
                      {m.senderRole}
                    </span>
                    <span className="text-[10px] text-[var(--wos-subtle)]">
                      {m.senderDepartment}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-[var(--wos-subtle)]">
                    {new Date(m.createdAt).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-xs whitespace-pre-wrap">{m.text}</p>
                {m.huddleRoom && (
                  <a
                    href={m.huddleRoom}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                  >
                    <Video size={12} /> Join Call
                  </a>
                )}
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-[var(--wos-border)] flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Message #${channel}...`}
            className="flex-1 bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs placeholder:text-[var(--wos-subtle)] focus:outline-none focus:border-emerald-500/50"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Send size={13} /> Send
          </button>
        </form>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Script from "next/script";
import ReactMarkdown from "react-markdown";
import {
  Globe,
  Plus,
  X,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  ExternalLink,
  Search,
  Lock,
  Sparkles,
  Code2,
  Laptop,
  Info,
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
} from "lucide-react";

interface SearchResultItem {
  title: string;
  url: string;
  snippet: string;
  source: string;
  displayUrl: string;
}

interface BrowserTab {
  id: string;
  title: string;
  inputUrl: string;
  mode: "google_home" | "search_results" | "iframe";
  resolvedUrl: string;
  searchQuery: string;
  history: { mode: "google_home" | "search_results" | "iframe"; url: string; query: string }[];
  historyIndex: number;
  reloadKey: number;
}

const GOOGLE_CSE_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CSE_ID || "754c15dbf1c1044eb";

declare global {
  interface Window {
    __gcse?: {
      parsetags?: "explicit" | "onload";
      callback?: () => void;
    };
    google?: {
      search?: {
        cse?: {
          element?: {
            render: (opts: {
              div: string | HTMLElement;
              tag: "search" | "searchbox" | "searchresults";
              gname?: string;
            }) => void;
            getElement: (gname: string) => {
              execute: (query: string) => void;
              clearAllResults: () => void;
            } | null;
          };
        };
      };
    };
  }
}

const SHORTCUTS = [
  { label: "Webory AI", target: "/ai-weboryskills", icon: Sparkles },
  { label: "Code Lab", target: "/playground", icon: Code2 },
  { label: "Localhost", target: "http://localhost:3000", icon: Laptop },
  { label: "Courses", target: "/courses", icon: BookOpen },
  { label: "Internships", target: "/internships", icon: Briefcase },
];

const QUICK_SEARCHES = [
  "Next.js 15 App Router",
  "Tailwind CSS grid",
  "Physics Wallah",
  "Digital Marketing KPIs",
];

function getHostnameFromUrl(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname;
  } catch {
    return "";
  }
}

function parseInputTarget(rawInput: string): {
  mode: "google_home" | "search_results" | "iframe";
  url: string;
  query: string;
  title: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed === "google://home") {
    return { mode: "google_home", url: "", query: "", title: "Google" };
  }

  if (trimmed.startsWith("/")) {
    return { mode: "iframe", url: trimmed, query: "", title: trimmed };
  }

  const looksLikeUrl =
    /^https?:\/\//i.test(trimmed) ||
    /^(localhost|127\.0\.0\.1)(:\d+)?(\/.*)?$/i.test(trimmed) ||
    (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed) && !trimmed.includes(" "));

  if (!looksLikeUrl) {
    return {
      mode: "search_results",
      url: "",
      query: trimmed,
      title: `${trimmed} - Google`,
    };
  }

  let urlStr = trimmed;
  if (!/^https?:\/\//i.test(urlStr)) {
    urlStr = /^(localhost|127\.0\.0\.1)/i.test(urlStr)
      ? `http://${urlStr}`
      : `https://${urlStr}`;
  }

  try {
    const parsed = new URL(urlStr);

    if (parsed.hostname.includes("google.") && parsed.searchParams.get("q")) {
      const q = parsed.searchParams.get("q") || "";
      return {
        mode: "search_results",
        url: "",
        query: q,
        title: `${q} - Google`,
      };
    }

    if (
      (parsed.hostname === "www.google.com" || parsed.hostname === "google.com") &&
      (parsed.pathname === "/" || parsed.pathname === "")
    ) {
      return { mode: "google_home", url: "", query: "", title: "Google" };
    }

    if (parsed.hostname.includes("figma.com") && !parsed.pathname.startsWith("/embed")) {
      return {
        mode: "iframe",
        url: `https://www.figma.com/embed?embed_host=webory&url=${encodeURIComponent(urlStr)}`,
        query: "",
        title: "Figma",
      };
    }

    if (parsed.hostname.includes("youtube.com") && parsed.searchParams.get("v")) {
      return {
        mode: "iframe",
        url: `https://www.youtube.com/embed/${parsed.searchParams.get("v")}`,
        query: "",
        title: "YouTube",
      };
    }

    if (parsed.hostname === "docs.google.com" && parsed.pathname.includes("/edit")) {
      return {
        mode: "iframe",
        url: urlStr.replace(/\/edit.*$/, "/preview"),
        query: "",
        title: "Google Docs",
      };
    }

    return { mode: "iframe", url: urlStr, query: "", title: parsed.hostname };
  } catch {
    return {
      mode: "search_results",
      url: "",
      query: trimmed,
      title: `${trimmed} - Google`,
    };
  }
}

export function BrowserApp() {
  const [tabs, setTabs] = useState<BrowserTab[]>([
    {
      id: "tab-1",
      title: "Google",
      inputUrl: "https://www.google.com",
      mode: "google_home",
      resolvedUrl: "",
      searchQuery: "",
      history: [{ mode: "google_home", url: "", query: "" }],
      historyIndex: 0,
      reloadKey: 0,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState("tab-1");
  const [engineMode, setEngineMode] = useState<"entire_web" | "cse">("entire_web");
  const [homeQuery, setHomeQuery] = useState("");
  const [searchFilter, setSearchFilter] = useState<"all" | "docs" | "code" | "github" | "wiki">("all");
  const [aiOverview, setAiOverview] = useState("");
  const [overviewExpanded, setOverviewExpanded] = useState(true);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [relatedQueries, setRelatedQueries] = useState<string[]>([]);
  const [searching, setSearching] = useState(false);
  const [showFrameNote, setShowFrameNote] = useState(true);
  const cseContainerRef = useRef<HTMLDivElement | null>(null);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const renderCseElement = useCallback((queryToExecute?: string) => {
    const container = cseContainerRef.current;
    const cseApi = window.google?.search?.cse?.element;
    if (!container || !cseApi) return;

    if (container.childElementCount === 0) {
      cseApi.render({
        div: container,
        tag: "search",
        gname: "workos-cse",
      });
    }

    if (queryToExecute) {
      setTimeout(() => {
        try {
          cseApi.getElement("workos-cse")?.execute(queryToExecute);
        } catch {
          // ignore
        }
      }, 60);
    }
  }, []);

  useEffect(() => {
    if (engineMode !== "cse") return;
    window.__gcse = {
      parsetags: "explicit",
      callback: () => renderCseElement(activeTab.searchQuery),
    };
    renderCseElement(activeTab.searchQuery);
  }, [engineMode, activeTab.searchQuery, renderCseElement]);

  const updateTab = (tabId: string, updater: (t: BrowserTab) => BrowserTab) => {
    setTabs((prev) => prev.map((t) => (t.id === tabId ? updater(t) : t)));
  };

  const navigateTab = (tabId: string, rawInput: string) => {
    const target = parseInputTarget(rawInput);
    updateTab(tabId, (t) => {
      const entry = { mode: target.mode, url: target.url, query: target.query };
      const nextHistory = [...t.history.slice(0, t.historyIndex + 1), entry];
      return {
        ...t,
        title: target.title,
        mode: target.mode,
        resolvedUrl: target.url,
        searchQuery: target.query,
        inputUrl:
          target.mode === "google_home"
            ? "https://www.google.com"
            : target.mode === "search_results"
            ? `https://www.google.com/search?q=${encodeURIComponent(target.query)}`
            : target.url,
        history: nextHistory,
        historyIndex: nextHistory.length - 1,
      };
    });
  };

  useEffect(() => {
    if (engineMode !== "entire_web") return;
    if (activeTab.mode !== "search_results" || !activeTab.searchQuery) return;
    let cancelled = false;
    setSearching(true);
    setAiOverview("");
    setRelatedQueries([]);

    fetch(
      `/api/work-os/search?q=${encodeURIComponent(activeTab.searchQuery)}&filter=${searchFilter}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setAiOverview(data.aiOverview || "");
          setResults(data.results || []);
          setRelatedQueries(data.relatedQueries || []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAiOverview("");
          setResults([]);
          setRelatedQueries([]);
        }
      })
      .finally(() => {
        if (!cancelled) setSearching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [engineMode, activeTab.id, activeTab.mode, activeTab.searchQuery, searchFilter, activeTab.reloadKey]);

  const handleCreateTab = () => {
    const id = `tab-${Date.now()}`;
    setTabs((prev) => [
      ...prev,
      {
        id,
        title: "Google",
        inputUrl: "https://www.google.com",
        mode: "google_home",
        resolvedUrl: "",
        searchQuery: "",
        history: [{ mode: "google_home", url: "", query: "" }],
        historyIndex: 0,
        reloadKey: 0,
      },
    ]);
    setActiveTabId(id);
  };

  const handleCloseTab = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    if (tabs.length === 1) {
      navigateTab(tabId, "google://home");
      return;
    }
    const idx = tabs.findIndex((t) => t.id === tabId);
    const remaining = tabs.filter((t) => t.id !== tabId);
    setTabs(remaining);
    if (activeTabId === tabId) {
      setActiveTabId(remaining[Math.max(0, idx - 1)].id);
    }
  };

  const handleBack = () => {
    if (activeTab.historyIndex <= 0) return;
    const prevIdx = activeTab.historyIndex - 1;
    const entry = activeTab.history[prevIdx];
    updateTab(activeTab.id, (t) => ({
      ...t,
      historyIndex: prevIdx,
      mode: entry.mode,
      resolvedUrl: entry.url,
      searchQuery: entry.query,
      title:
        entry.mode === "google_home"
          ? "Google"
          : entry.mode === "search_results"
          ? `${entry.query} - Google`
          : entry.url,
      inputUrl:
        entry.mode === "google_home"
          ? "https://www.google.com"
          : entry.mode === "search_results"
          ? `https://www.google.com/search?q=${encodeURIComponent(entry.query)}`
          : entry.url,
    }));
  };

  const handleForward = () => {
    if (activeTab.historyIndex >= activeTab.history.length - 1) return;
    const nextIdx = activeTab.historyIndex + 1;
    const entry = activeTab.history[nextIdx];
    updateTab(activeTab.id, (t) => ({
      ...t,
      historyIndex: nextIdx,
      mode: entry.mode,
      resolvedUrl: entry.url,
      searchQuery: entry.query,
      title:
        entry.mode === "google_home"
          ? "Google"
          : entry.mode === "search_results"
          ? `${entry.query} - Google`
          : entry.url,
      inputUrl:
        entry.mode === "google_home"
          ? "https://www.google.com"
          : entry.mode === "search_results"
          ? `https://www.google.com/search?q=${encodeURIComponent(entry.query)}`
          : entry.url,
    }));
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTab(activeTab.id, activeTab.inputUrl);
  };

  const externalGoogleUrl = activeTab.searchQuery
    ? `https://www.google.com/search?q=${encodeURIComponent(activeTab.searchQuery)}`
    : "https://www.google.com";

  return (
    <div className="flex flex-col h-full bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl overflow-hidden shadow-sm">
      {engineMode === "cse" && (
        <Script
          src={`https://cse.google.com/cse.js?cx=${GOOGLE_CSE_ID}`}
          strategy="afterInteractive"
          onLoad={() => renderCseElement(activeTab.searchQuery)}
        />
      )}

      {/* Chrome Tab Strip */}
      <div className="bg-[var(--wos-input)] border-b border-[var(--wos-border)] px-2 pt-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto flex-1">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`group flex items-center gap-2 px-3 py-1.5 rounded-t-lg text-xs cursor-pointer max-w-[190px] min-w-[110px] border-t border-x transition ${
                  isActive
                    ? "bg-[var(--wos-surface)] border-[var(--wos-border)] text-[var(--wos-text)] font-medium"
                    : "bg-transparent border-transparent text-[var(--wos-muted)] hover:bg-[var(--wos-hover)]"
                }`}
              >
                <Globe
                  size={12}
                  className={isActive ? "text-emerald-500 shrink-0" : "shrink-0 opacity-60"}
                />
                <span className="truncate flex-1">{tab.title}</span>
                <button
                  onClick={(e) => handleCloseTab(e, tab.id)}
                  className="opacity-60 hover:opacity-100 p-0.5 rounded hover:bg-[var(--wos-hover)]"
                  title="Close Tab"
                >
                  <X size={11} />
                </button>
              </div>
            );
          })}
          <button
            onClick={handleCreateTab}
            className="p-1.5 rounded-md text-[var(--wos-muted)] hover:text-[var(--wos-text)] hover:bg-[var(--wos-hover)] transition shrink-0"
            title="New Tab"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Engine Switcher */}
        <div className="hidden sm:flex items-center gap-1 pb-1.5 pr-1 shrink-0">
          <button
            onClick={() => setEngineMode("entire_web")}
            className={`px-2 py-0.5 rounded text-[10px] font-medium border transition ${
              engineMode === "entire_web"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                : "text-[var(--wos-muted)] border-transparent hover:border-[var(--wos-border)]"
            }`}
          >
            Entire Web
          </button>
          <button
            onClick={() => setEngineMode("cse")}
            className={`px-2 py-0.5 rounded text-[10px] font-medium border transition ${
              engineMode === "cse"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                : "text-[var(--wos-muted)] border-transparent hover:border-[var(--wos-border)]"
            }`}
          >
            Google CSE
          </button>
        </div>
      </div>

      {/* Omnibox / Address Bar */}
      <div className="bg-[var(--wos-surface)] border-b border-[var(--wos-border)] px-3 py-2 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <button
            onClick={handleBack}
            disabled={activeTab.historyIndex <= 0}
            className="p-1.5 rounded-md hover:bg-[var(--wos-hover)] text-[var(--wos-muted)] disabled:opacity-30"
          >
            <ArrowLeft size={14} />
          </button>
          <button
            onClick={handleForward}
            disabled={activeTab.historyIndex >= activeTab.history.length - 1}
            className="p-1.5 rounded-md hover:bg-[var(--wos-hover)] text-[var(--wos-muted)] disabled:opacity-30"
          >
            <ArrowRight size={14} />
          </button>
          <button
            onClick={() =>
              updateTab(activeTab.id, (t) => ({ ...t, reloadKey: t.reloadKey + 1 }))
            }
            className="p-1.5 rounded-md hover:bg-[var(--wos-hover)] text-[var(--wos-muted)]"
          >
            <RotateCw size={13} />
          </button>
          <button
            onClick={() => navigateTab(activeTab.id, "google://home")}
            className="p-1.5 rounded-md hover:bg-[var(--wos-hover)] text-[var(--wos-muted)]"
            title="Home"
          >
            <Home size={14} />
          </button>
        </div>

        <form onSubmit={handleAddressSubmit} className="flex-1 min-w-[180px] relative">
          <Lock size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500" />
          <input
            value={activeTab.inputUrl}
            onChange={(e) =>
              updateTab(activeTab.id, (t) => ({ ...t, inputUrl: e.target.value }))
            }
            placeholder="Search anything or enter URL (Figma, Docs, localhost:3000, /ai-weboryskills)..."
            className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-full pl-8 pr-4 py-1.5 text-xs focus:outline-none focus:border-emerald-500/50"
          />
        </form>

        <a
          href={activeTab.mode === "iframe" ? activeTab.resolvedUrl : externalGoogleUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--wos-input)] hover:bg-[var(--wos-hover)] border border-[var(--wos-border)] text-[11px] font-medium text-[var(--wos-muted)]"
          title="Open externally"
        >
          <ExternalLink size={12} />
          <span className="hidden md:inline">External</span>
        </a>
      </div>

      {/* Main Browser Viewport */}
      <div className="flex-1 min-h-[420px] relative bg-[var(--wos-bg)] overflow-y-auto">
        {engineMode === "cse" && activeTab.mode !== "iframe" ? (
          <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-[var(--wos-muted)]">
              <span>Google Programmable Search (CSE)</span>
              <button
                onClick={() => setEngineMode("entire_web")}
                className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
              >
                Switch to Entire Web Search &rarr;
              </button>
            </div>
            <div className="wos-gcse-shell bg-white text-slate-900 border border-[var(--wos-border)] rounded-xl p-4 sm:p-6 shadow-sm min-h-[280px]">
              <div ref={cseContainerRef} id="workos-google-cse" />
            </div>
          </div>
        ) : activeTab.mode === "google_home" ? (
          /* Sleek Chrome / Google New Tab Page */
          <div className="min-h-full flex flex-col items-center justify-center p-6 bg-[radial-gradient(#10b98114_1px,transparent_1px)] [background-size:22px_22px]">
            <div className="w-full max-w-xl space-y-7 text-center">
              <div className="space-y-2.5">
                <div className="text-5xl sm:text-6xl font-semibold tracking-tight select-none">
                  <span className="text-[#4285F4]">G</span>
                  <span className="text-[#EA4335]">o</span>
                  <span className="text-[#FBBC05]">o</span>
                  <span className="text-[#4285F4]">g</span>
                  <span className="text-[#34A853]">l</span>
                  <span className="text-[#EA4335]">e</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--wos-surface)] border border-[var(--wos-border)] text-[11px] text-[var(--wos-muted)] shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Entire Web Search • Webory Skills OS</span>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (homeQuery.trim()) {
                    navigateTab(activeTab.id, homeQuery);
                    setHomeQuery("");
                  }
                }}
              >
                <div className="relative group">
                  <Search
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--wos-subtle)] group-focus-within:text-emerald-500 transition-colors"
                  />
                  <input
                    value={homeQuery}
                    onChange={(e) => setHomeQuery(e.target.value)}
                    placeholder="Search anything on the web or paste a URL..."
                    className="w-full bg-[var(--wos-surface)] border border-[var(--wos-border-strong)] rounded-full pl-11 pr-24 py-3.5 text-sm shadow-md focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                  >
                    Search
                  </button>
                </div>
              </form>

              {/* Chrome-Style Quick Shortcuts */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                {SHORTCUTS.map((sc) => {
                  const Icon = sc.icon;
                  return (
                    <button
                      key={sc.label}
                      onClick={() => navigateTab(activeTab.id, sc.target)}
                      className="group flex flex-col items-center gap-2 w-16"
                    >
                      <div className="w-11 h-11 rounded-2xl bg-[var(--wos-surface)] border border-[var(--wos-border)] group-hover:border-emerald-500/50 group-hover:bg-emerald-500/10 flex items-center justify-center text-[var(--wos-muted)] group-hover:text-emerald-500 transition shadow-sm">
                        <Icon size={17} />
                      </div>
                      <span className="text-[11px] text-[var(--wos-muted)] group-hover:text-[var(--wos-text)] truncate w-full text-center">
                        {sc.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Sample Search Chips */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
                <span className="text-[10px] text-[var(--wos-subtle)] mr-1">Try:</span>
                {QUICK_SEARCHES.map((q) => (
                  <button
                    key={q}
                    onClick={() => navigateTab(activeTab.id, q)}
                    className="px-2.5 py-1 rounded-full bg-[var(--wos-surface)] border border-[var(--wos-border)] hover:border-emerald-500/40 text-[11px] text-[var(--wos-muted)] hover:text-[var(--wos-text)] transition"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : activeTab.mode === "search_results" ? (
          /* Clean Authentic Google SERP Layout */
          <div className="min-h-full bg-[var(--wos-bg)]">
            <div className="bg-[var(--wos-surface)] border-b border-[var(--wos-border)] px-4 sm:px-8 pt-3 pb-0 space-y-3">
              <div className="max-w-4xl flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  onClick={() => navigateTab(activeTab.id, "google://home")}
                  className="text-xl font-semibold tracking-tight shrink-0 text-left"
                >
                  <span className="text-[#4285F4]">G</span>
                  <span className="text-[#EA4335]">o</span>
                  <span className="text-[#FBBC05]">o</span>
                  <span className="text-[#4285F4]">g</span>
                  <span className="text-[#34A853]">l</span>
                  <span className="text-[#EA4335]">e</span>
                </button>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    navigateTab(activeTab.id, activeTab.searchQuery);
                  }}
                  className="flex-1 flex gap-2"
                >
                  <div className="relative flex-1">
                    <input
                      value={activeTab.searchQuery}
                      onChange={(e) =>
                        updateTab(activeTab.id, (t) => ({ ...t, searchQuery: e.target.value }))
                      }
                      className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-full pl-4 pr-10 py-2 text-xs sm:text-sm focus:outline-none focus:border-emerald-500/60"
                    />
                    <button
                      type="submit"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white transition"
                      title="Search"
                    >
                      <Search size={13} />
                    </button>
                  </div>
                </form>

                <a
                  href={externalGoogleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--wos-input)] border border-[var(--wos-border)] text-xs font-medium hover:border-emerald-500/40 shrink-0 self-start sm:self-auto"
                >
                  <ExternalLink size={12} className="text-emerald-500" /> Google.com
                </a>
              </div>

              <div className="max-w-4xl flex items-center gap-5 overflow-x-auto text-xs">
                {[
                  { id: "all", label: "All" },
                  { id: "docs", label: "MDN Docs" },
                  { id: "code", label: "StackOverflow" },
                  { id: "github", label: "GitHub" },
                  { id: "wiki", label: "Wikipedia" },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSearchFilter(f.id as any)}
                    className={`pb-2.5 border-b-2 font-medium whitespace-nowrap transition ${
                      searchFilter === f.id
                        ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                        : "border-transparent text-[var(--wos-muted)] hover:text-[var(--wos-text)]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-w-4xl px-4 sm:px-8 py-5 space-y-6">
              {searching ? (
                /* Clean Skeleton Shimmer while searching */
                <div className="space-y-5 max-w-2xl animate-pulse">
                  <div className="h-24 rounded-xl bg-[var(--wos-surface)] border border-[var(--wos-border)]" />
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-3 w-40 rounded bg-[var(--wos-surface)]" />
                      <div className="h-5 w-72 rounded bg-[var(--wos-surface)]" />
                      <div className="h-3 w-full rounded bg-[var(--wos-surface)]" />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {aiOverview && (
                    <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] border-l-4 border-l-emerald-500 rounded-xl p-4 sm:p-5 space-y-2 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <Sparkles size={14} /> AI Overview
                        </div>
                        <button
                          onClick={() => setOverviewExpanded(!overviewExpanded)}
                          className="text-[11px] text-[var(--wos-muted)] hover:text-[var(--wos-text)] flex items-center gap-1"
                        >
                          {overviewExpanded ? (
                            <>
                              Show less <ChevronUp size={13} />
                            </>
                          ) : (
                            <>
                              Expand <ChevronDown size={13} />
                            </>
                          )}
                        </button>
                      </div>
                      <div
                        className={`text-xs sm:text-sm leading-relaxed text-[var(--wos-text)] prose prose-sm dark:prose-invert max-w-none ${
                          overviewExpanded ? "" : "line-clamp-3"
                        }`}
                      >
                        <ReactMarkdown>{aiOverview}</ReactMarkdown>
                      </div>
                    </div>
                  )}

                  {results.length === 0 && !aiOverview ? (
                    <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-8 text-center space-y-2">
                      <p className="text-xs text-[var(--wos-muted)]">
                        No results matched &quot;{activeTab.searchQuery}&quot;.
                      </p>
                      <a
                        href={externalGoogleUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
                      >
                        Search directly on Google.com <ExternalLink size={12} />
                      </a>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {results.map((item, idx) => {
                        const hostname = getHostnameFromUrl(item.url);
                        const faviconSrc =
                          hostname && !hostname.includes("vertexaisearch")
                            ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(
                                hostname
                              )}&sz=32`
                            : "";

                        return (
                          <div key={idx} className="group space-y-1 max-w-2xl">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-6 h-6 rounded-full bg-[var(--wos-surface)] border border-[var(--wos-border)] flex items-center justify-center overflow-hidden shrink-0">
                                  {faviconSrc ? (
                                    <img
                                      src={faviconSrc}
                                      alt=""
                                      className="w-4 h-4 object-contain"
                                    />
                                  ) : (
                                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                                      {(item.displayUrl || "W")[0]}
                                    </span>
                                  )}
                                </div>
                                <div className="min-w-0 leading-tight">
                                  <div className="text-xs font-medium text-[var(--wos-text)] truncate">
                                    {hostname || item.source}
                                  </div>
                                  <div className="text-[11px] text-[var(--wos-subtle)] truncate">
                                    {item.displayUrl}
                                  </div>
                                </div>
                              </div>
                              <button
                                onClick={() => navigateTab(activeTab.id, item.url)}
                                className="opacity-75 group-hover:opacity-100 inline-flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-full bg-[var(--wos-surface)] border border-[var(--wos-border)] hover:border-emerald-500/40 text-[var(--wos-muted)] hover:text-[var(--wos-text)] shrink-0 transition"
                                title="Preview inside OS tab"
                              >
                                Preview <ArrowUpRight size={10} />
                              </button>
                            </div>

                            <a
                              href={item.url}
                              target="_blank"
                              rel="noreferrer"
                              className="block text-base sm:text-lg font-medium text-[#1a0dab] dark:text-[#8ab4f8] hover:underline leading-snug pt-0.5"
                            >
                              {item.title}
                            </a>

                            <p className="text-xs sm:text-[13px] text-[var(--wos-muted)] line-clamp-2 leading-relaxed">
                              {item.snippet}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {relatedQueries.length > 0 && (
                    <div className="pt-4 border-t border-[var(--wos-border)] space-y-2.5">
                      <div className="text-xs font-semibold text-[var(--wos-muted)]">
                        Related searches
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {relatedQueries.map((rq, idx) => (
                          <button
                            key={idx}
                            onClick={() => navigateTab(activeTab.id, rq)}
                            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--wos-surface)] border border-[var(--wos-border)] hover:border-emerald-500/40 text-xs transition"
                          >
                            <Search size={11} className="text-[var(--wos-subtle)]" />
                            <span>{rq}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          /* Embedded Iframe Mode */
          <div className="w-full h-full flex flex-col">
            {showFrameNote && (
              <div className="px-3 py-1.5 bg-emerald-500/10 border-b border-emerald-500/20 flex items-center justify-between gap-2 text-[11px] text-emerald-800 dark:text-emerald-300">
                <span className="flex items-center gap-1.5 truncate">
                  <Info size={12} className="shrink-0" />
                  If an external site blocks embedded view (X-Frame-Options), click External in the top-right bar.
                </span>
                <button
                  onClick={() => setShowFrameNote(false)}
                  className="text-[10px] underline shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}
            <iframe
              key={`${activeTab.id}-${activeTab.reloadKey}`}
              src={activeTab.resolvedUrl}
              title={activeTab.title}
              className="w-full flex-1 bg-white border-0 min-h-[380px]"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
            />
          </div>
        )}
      </div>
    </div>
  );
}

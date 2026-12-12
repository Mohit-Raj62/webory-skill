"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { MessageCircle, X, Send, Loader2, Minimize2, Bot, Terminal } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import Strands from "./Strands";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AIResponse {
  message: string;
  suggestedActions?: string[];
  links?: { text: string; url: string }[];
}

const HIDDEN_PATHS = [
  "/admin",
  "/teacher",
  "/payment",
  "/checkout",
  "/ai-weboryskills",
  "/api",
  "/exams",
  "/work-os",
];

export default function SupportChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dragConstraintsRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  const shouldShow = !HIDDEN_PATHS.some((hiddenPath) =>
    pathname?.startsWith(hiddenPath)
  );

  // Hide floating chat button while mobile navigation menu is open
  useEffect(() => {
    if (typeof window === "undefined" || !window.MutationObserver) return;

    const syncMenuState = () => {
      setIsMobileMenuOpen(document.body.classList.contains("mobile-menu-open"));
    };

    syncMenuState();
    const observer = new window.MutationObserver(syncMenuState);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    return () => observer.disconnect();
  }, []);


  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/support-chat/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: inputMessage,
          sessionId: sessionId,
          currentPage: window.location.pathname,
          deviceType: window.innerWidth < 768 ? "mobile" : "desktop",
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSessionId(data.sessionId);
        const aiResponse: AIResponse = data.response;

        const assistantMessage: Message = {
          role: "assistant",
          content: JSON.stringify(aiResponse),
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        throw new Error(data.error || "Failed to get response");
      }
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: JSON.stringify({
          message:
            "Sorry, I'm having trouble connecting right now. Please try again! 😔",
        }),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const parseAssistantMessage = (content: string): AIResponse => {
    try {
      return JSON.parse(content);
    } catch {
      return { message: content };
    }
  };

  // Don't render if on hidden pages
  if (!shouldShow) {
    return null;
  }

  return (
    <>
      {/* Viewport Drag Constraints */}
      <div
        ref={dragConstraintsRef}
        className="fixed inset-4 pointer-events-none z-[998] print:hidden"
      />

      {/* Floating Draggable Chat Orb */}
      <AnimatePresence>
        {!isOpen && !isMobileMenuOpen && (
          <motion.div
            drag
            dragConstraints={dragConstraintsRef}
            dragElastic={0.05}
            dragMomentum={false}
            onDragStart={() => {
              isDraggingRef.current = true;
            }}
            onDragEnd={() => {
              setTimeout(() => {
                isDraggingRef.current = false;
              }, 100);
            }}
            initial={{ scale: 0, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 0.88, y: 0 }}
            whileHover={{ opacity: 1, scale: 1.05 }}
            whileDrag={{ opacity: 1, scale: 1.08 }}
            exit={{ scale: 0, opacity: 0, y: 15 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] right-4 md:bottom-6 md:right-6 z-[999] flex items-center print:hidden group select-none cursor-grab active:cursor-grabbing"
          >
            {/* Transparent Draggable Strands Orb */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (!isDraggingRef.current) {
                  setIsOpen(true);
                }
              }}
              className="relative flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded-full bg-slate-950/40 backdrop-blur-md border border-white/15 shadow-lg shadow-black/25 hover:shadow-xl transition-shadow duration-200 overflow-hidden"
              aria-label="Open support chat (drag to move)"
              title="Drag to move · Click to chat"
            >
              <div className="w-full h-full pointer-events-none">
                <Strands
                  glass
                  glassSize={1.1}
                  energy={0.7}
                  opacity={0.9}
                  interactive={false}
                  intro={false}
                />
              </div>

              {/* Status Indicator */}
              <span className="absolute top-0.5 right-0.5 flex h-3 w-3">
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-slate-950/80" />
              </span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed z-[999] flex flex-col overflow-hidden bg-zinc-950 shadow-2xl shadow-black/50 border border-zinc-800 bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] left-4 right-4 h-[65vh] max-h-[520px] md:max-h-[80vh] rounded-2xl md:left-auto md:right-6 md:bottom-6 md:w-[390px] md:h-[600px] print:hidden"
          >
            {/* Header - Professional Neutral Dark */}
            <div className="flex items-center justify-between p-4 bg-slate-900 text-white border-b border-slate-800 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 rounded-full bg-slate-950 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                  <Strands
                    glass
                    glassSize={1.15}
                    energy={isLoading ? 0.9 : 0.6}
                    listening={isLoading}
                    interactive={false}
                    intro={false}
                  />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-white">Webory Nexus</h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5">
                    <span className="h-2 w-2 bg-emerald-400 rounded-full"></span>
                    Online • Support
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="hover:bg-slate-800 text-slate-300 hover:text-white p-2 rounded-lg transition-colors"
                aria-label="Close chat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#09090b]">
              {messages.length === 0 && (
                <div className="text-center mt-4 px-2">
                  <div className="relative h-20 w-20 mx-auto mb-3 rounded-full overflow-hidden border border-zinc-800 bg-zinc-950 shadow-lg">
                    <Strands
                      glass
                      glassSize={1.15}
                      energy={0.7}
                      interactive
                      clickPulse
                      intro={false}
                    />
                  </div>
                  <h4 className="font-semibold text-white text-base">
                    Webory Nexus
                  </h4>
                  <p className="text-xs text-zinc-400 mt-1">
                    Ask anything about courses, certificates, or AI Practice.
                  </p>
                  <div className="mt-5 space-y-2">
                    <button
                      onClick={() =>
                        setInputMessage("What courses do you offer?")
                      }
                      className="block w-full text-left px-4 py-2.5 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs font-medium text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700 hover:text-white transition-colors"
                    >
                      What courses do you offer?
                    </button>
                    <button
                      onClick={() =>
                        setInputMessage("How do I get a certificate?")
                      }
                      className="block w-full text-left px-4 py-2.5 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs font-medium text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700 hover:text-white transition-colors"
                    >
                      How do I get a certificate?
                    </button>
                    <button
                      onClick={() => setInputMessage("Tell me about AI Practice")}
                      className="block w-full text-left px-4 py-2.5 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs font-medium text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700 hover:text-white transition-colors"
                    >
                      Tell me about AI Practice
                    </button>
                  </div>
                </div>
              )}

              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex items-end gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="h-7 w-7 rounded-full overflow-hidden shrink-0 border border-blue-400/30 bg-gray-900 shadow-sm mb-1 p-0.5">
                      <Image
                        src="/webory-logo.png"
                        alt="Webory Nexus"
                        width={28}
                        height={28}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-zinc-900 text-zinc-100 border border-zinc-800"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <AssistantMessage content={msg.content} />
                    ) : (
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    )}
                    <p
                      className={`text-xs mt-1.5 ${msg.role === "user" ? "text-white/75" : "text-zinc-400"}`}
                    >
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-end gap-2 justify-start">
                  <div className="h-7 w-7 rounded-full overflow-hidden shrink-0 border border-blue-400/30 bg-gray-900 shadow-sm mb-1 p-0.5">
                    <Image
                      src="/webory-logo.png"
                      alt="Webory Nexus"
                      width={28}
                      height={28}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="bg-white dark:bg-gray-700 rounded-2xl px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        Typing...
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3.5 bg-zinc-950 border-t border-zinc-800">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask anything..."
                  rows={1}
                  className="flex-1 resize-none rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                  disabled={isLoading}
                />
                <button
                  onClick={sendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <p className="text-[11px] text-zinc-500 mt-2">
                Enter to send · Shift+Enter for new line
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Component to render assistant messages with formatting
function AssistantMessage({ content }: { content: string }) {
  const data = (() => {
    try {
      return JSON.parse(content);
    } catch {
      return { message: content };
    }
  })();

  return (
    <div className="space-y-2">
      <div className="text-sm prose prose-sm prose-invert text-zinc-100 max-w-none prose-p:text-zinc-100 prose-li:text-zinc-100 prose-strong:text-white prose-headings:text-white">
        <ReactMarkdown>{data.message}</ReactMarkdown>
      </div>

      {data.suggestedActions && data.suggestedActions.length > 0 && (
        <div className="space-y-1 mt-2">
          <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">
            Suggested actions:
          </p>
          {data.suggestedActions.map((action: string, idx: number) => (
            <div
              key={idx}
              className="text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-2 py-1 rounded"
            >
              • {action}
            </div>
          ))}
        </div>
      )}

      {data.links && data.links.length > 0 && (
        <div className="space-y-1 mt-2">
          {data.links.map((link: { text: string; url: string }, idx: number) => (
            <a
              key={idx}
              href={link.url}
              className="block text-xs text-blue-600 dark:text-blue-400 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              🔗 {link.text}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

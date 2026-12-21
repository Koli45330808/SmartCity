import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bot,
  Send,
  Sparkles,
  X,
  Trash2,
  ArrowUpRight,
  Languages,
  Loader2,
  Maximize2,
} from "lucide-react";

import {
  clearAiHistory,
  getAiHistory,
  sendAiMessage,
  sendPublicAiMessage,
} from "../services/aiService";
import { getCurrentUser, isAuthenticated } from "../services/authService";

const INITIAL_WELCOME = {
  id: "welcome",
  sender: "bot",
  text: "Hi! I'm SmartCity AI Copilot. Ask me to track your complaints, classify a civic issue, or guide you through the portal.",
  actions: [],
  followUps: [
    "Track my complaints",
    "There is a large pothole near market",
    "How long does resolution take?",
  ],
};

export default function FloatingChatbot({ externalOpen, onExternalOpenChange }) {
  const navigate = useNavigate();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = onExternalOpenChange || setInternalOpen;

  const authed = isAuthenticated();
  const user = getCurrentUser();

  const [language, setLanguage] = useState("English");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [messages, setMessages] = useState([INITIAL_WELCOME]);
  const endRef = useRef(null);

  useEffect(() => {
    if (!open || !authed) return;
    let active = true;

    async function load() {
      setLoadingHistory(true);
      try {
        const history = await getAiHistory();
        if (active && Array.isArray(history) && history.length > 0) {
          setMessages(history);
        }
      } catch {
        // Keep default welcome message on fallback
      } finally {
        if (active) setLoadingHistory(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [open, authed]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, sending]);

  async function handleSend(rawText = input) {
    const text = rawText.trim();
    if (!text || sending) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: "user",
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const reply = authed
        ? await sendAiMessage(text, language)
        : await sendPublicAiMessage(text, language);

      setMessages((prev) => [...prev, reply]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "bot",
          text: "I couldn't reach the SmartCity AI service right now. Please make sure the backend server is running.",
          actions: [],
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  async function handleClear() {
    if (authed) {
      try {
        await clearAiHistory();
      } catch {
        // ignore
      }
    }
    setMessages([INITIAL_WELCOME]);
  }

  function handleActionClick(action) {
    setOpen(false);
    navigate(action.route, {
      state: action.prefill && Object.keys(action.prefill).length > 0
        ? { aiPrefill: action.prefill }
        : undefined,
    });
  }

  const lastBotFollowUps =
    [...messages].reverse().find((m) => m.sender === "bot" && m.followUps?.length)?.followUps ||
    INITIAL_WELCOME.followUps;

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open SmartCity AI Chatbot"
          className="group flex items-center gap-3 rounded-full bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-2xl shadow-blue-600/30 ring-2 ring-white/80 transition hover:-translate-y-0.5 hover:shadow-blue-600/45"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
            <Bot size={19} />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-blue-600" />
          </span>
          <span>Ask SmartCity AI</span>
          <Sparkles size={16} className="text-amber-300 transition group-hover:rotate-12" />
        </button>
      ) : (
        <div
          role="dialog"
          aria-label="SmartCity AI Assistant"
          className="flex h-[560px] w-[min(92vw,410px)] flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/20"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 shadow-inner">
                <Bot size={21} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold">SmartCity AI</h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Live
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">
                  {user ? `${user.fullName} · ${user.role.replace("_", " ")}` : "Public Civic Guide"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {user?.role === "CITIZEN" && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate("/citizen/assistant");
                  }}
                  title="Open Fullscreen Assistant"
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <Maximize2 size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={handleClear}
                title="Clear chat"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <Trash2 size={16} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chatbot"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Language bar */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs">
            <span className="font-medium text-slate-500">
              AI Civic Triage & Live DB Lookup
            </span>
            <label className="flex items-center gap-1.5 font-semibold text-slate-700">
              <Languages size={14} className="text-blue-600" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent outline-none"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Marathi">Marathi</option>
              </select>
            </label>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-sm">
            {loadingHistory && (
              <div className="flex items-center justify-center gap-2 py-4 text-xs text-slate-400">
                <Loader2 size={15} className="animate-spin" />
                Loading conversation...
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[86%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed ${
                    msg.sender === "user"
                      ? "rounded-br-sm bg-blue-600 text-white shadow-sm"
                      : "rounded-bl-sm border border-slate-200/80 bg-slate-50 text-slate-800"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.actions.map((action, idx) => (
                      <button
                        key={`${action.label}-${idx}`}
                        type="button"
                        onClick={() => handleActionClick(action)}
                        className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                      >
                        {action.label}
                        <ArrowUpRight size={13} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                  <Loader2 size={13} className="animate-spin" />
                </span>
                SmartCity AI is thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick follow-ups */}
          {lastBotFollowUps?.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-slate-50/70 px-3 py-2">
              {lastBotFollowUps.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSend(chip)}
                  className="shrink-0 rounded-full border border-blue-200 bg-white px-2.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask status or describe an issue..."
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs outline-none focus:border-blue-600 focus:bg-white"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:opacity-40"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

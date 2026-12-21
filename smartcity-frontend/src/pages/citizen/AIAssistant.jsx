import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bot,
  Send,
  Sparkles,
  UserRound,
  Languages,
  Trash2,
  ArrowUpRight,
  Loader2,
  ClipboardList,
  ShieldAlert,
  Zap,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import { StatusBadge } from "../../components/StatusBadge";
import {
  clearAiHistory,
  getAiHistory,
  sendAiMessage,
} from "../../services/aiService";
import { getMyComplaints } from "../../services/complaintService";

const PRESET_PROMPTS = {
  English: [
    "What is the status of my complaints?",
    "There is a huge pothole and waterlogging near Main Market",
    "Streetlight is sparking and wire is hanging near school",
    "What are the SLA response times?",
  ],
  Hindi: [
    "मेरी शिकायतों का स्टेटस बताएं",
    "मुख्य बाजार में बड़ा गड्ढा और पानी भरा है",
    "स्कूल के पास स्ट्रीटलाइट में चिंगारी निकल रही है",
    "SLA समय सीमा क्या है?",
  ],
  Marathi: [
    "माझ्या तक्रारींची स्थिती सांगा",
    "मुख्य बाजारात मोठा खड्डा आणि पाणी साचले आहे",
    "शाळेजवळ पथदिव्याची तार लटकत आहे",
    "SLA वेळेची मर्यादा काय आहे?",
  ],
};

const WELCOME_MSG = {
  id: "welcome-bot",
  sender: "bot",
  text: "Hello! I am your live SmartCity AI Copilot.\n\n• Ask me about your real-time complaint statuses (e.g. \"Track #1\")\n• Describe any civic issue in English, Hindi, or Marathi and I will auto-classify it and pre-fill your complaint form\n• Check SLA timelines and resolution confirmation steps",
  actions: [],
  followUps: PRESET_PROMPTS.English,
};

export default function AIAssistant() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState("English");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [complaints, setComplaints] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const [historyRes, complaintsRes] = await Promise.allSettled([
          getAiHistory(),
          getMyComplaints(),
        ]);

        if (!active) return;

        if (
          historyRes.status === "fulfilled" &&
          Array.isArray(historyRes.value) &&
          historyRes.value.length > 0
        ) {
          setMessages(historyRes.value);
        }
        if (
          complaintsRes.status === "fulfilled" &&
          Array.isArray(complaintsRes.value)
        ) {
          setComplaints(complaintsRes.value);
        }
      } finally {
        if (active) setLoadingHistory(false);
      }
    }

    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function sendMessage(text = input) {
    const question = text.trim();
    if (!question || sending) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: question },
    ]);
    setInput("");
    setSending(true);

    try {
      const reply = await sendAiMessage(question, language);
      setMessages((prev) => [...prev, reply]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "bot",
          text: "Unable to connect to the SmartCity AI service. Please verify the backend is running.",
          actions: [],
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  async function handleClear() {
    try {
      await clearAiHistory();
    } catch {
      // ignore
    }
    setMessages([WELCOME_MSG]);
  }

  function handleAction(action) {
    navigate(action.route, {
      state:
        action.prefill && Object.keys(action.prefill).length > 0
          ? { aiPrefill: action.prefill }
          : undefined,
    });
  }

  const activeSuggestions = PRESET_PROMPTS[language] || PRESET_PROMPTS.English;

  return (
    <PortalLayout
      role="CITIZEN"
      title="SmartCity AI Assistant"
      subtitle="Live database-connected civic copilot & instant triage"
      hideFloatingChat
      headerActions={
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold">
            <Languages size={15} className="text-blue-600" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent outline-none"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Marathi">Marathi</option>
            </select>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <Trash2 size={14} />
            Clear
          </button>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* MAIN CHAT CARD */}
        <div className="flex h-[calc(100vh-190px)] min-h-[540px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-blue-50 via-indigo-50/70 to-white px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md">
                <Sparkles size={21} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-slate-900">SmartCity AI Copilot</h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Connected to Live DB
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Real-time ticket tracking, multilingual support & automated issue routing
                </p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto p-5 md:p-6" aria-live="polite">
            {loadingHistory && (
              <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
                <Loader2 size={18} className="animate-spin text-blue-600" />
                Loading chat history...
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.sender === "bot" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                    <Bot size={19} />
                  </div>
                )}

                <div className="max-w-[82%] space-y-2">
                  <div
                    className={`whitespace-pre-line rounded-2xl px-5 py-3.5 text-sm leading-7 ${
                      message.sender === "user"
                        ? "rounded-br-sm bg-blue-700 text-white shadow-sm"
                        : "rounded-bl-sm border border-slate-200/80 bg-slate-50 text-slate-800"
                    }`}
                  >
                    {message.text}
                  </div>

                  {message.actions && message.actions.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {message.actions.map((action, idx) => (
                        <button
                          key={`${action.label}-${idx}`}
                          type="button"
                          onClick={() => handleAction(action)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-700 hover:text-white"
                        >
                          {action.label}
                          <ArrowUpRight size={14} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {message.sender === "user" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                    <UserRound size={18} />
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <Loader2 size={17} className="animate-spin" />
                </div>
                Analyzing your request...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions & Input */}
          <div className="border-t border-slate-100 bg-slate-50/70 p-4 md:p-5">
            <div className="mb-3 flex flex-wrap gap-2">
              {activeSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => sendMessage(suggestion)}
                  className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex gap-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about a ticket (#1) or describe a problem to auto-draft..."
                aria-label="Message"
                className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="submit"
                disabled={!input.trim() || sending}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-50"
                aria-label="Send message"
              >
                <Send size={18} />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </div>

        {/* LIVE CONTEXT SIDEBAR */}
        <aside className="space-y-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Zap size={17} className="text-amber-500" />
              What I Can Do
            </div>
            <ul className="mt-3 space-y-2.5 text-xs leading-5 text-slate-600">
              <li>• Look up real-time status & assigned officer for any of your tickets</li>
              <li>• Classify a street issue & pre-fill the Report Complaint form</li>
              <li>• Answer questions in English, Hindi, or Marathi</li>
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ClipboardList size={17} className="text-blue-600" />
                Your Recent Tickets
              </h3>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                {complaints.length}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {complaints.slice(0, 4).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => sendMessage(`Track #${c.id}`)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-blue-300 hover:bg-blue-50/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-blue-700">#{c.id}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="mt-1.5 truncate text-xs font-semibold text-slate-800">
                    {c.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Click to ask AI about this ticket
                  </p>
                </button>
              ))}

              {complaints.length === 0 && (
                <p className="text-xs text-slate-500">
                  No complaints yet. Describe an issue in chat to draft one!
                </p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-900">
            <div className="flex items-center gap-2 font-bold">
              <ShieldAlert size={16} />
              Emergency Notice
            </div>
            <p className="mt-2 leading-5 text-amber-800">
              For immediate life-safety emergencies (fire, live electrical hazards, or severe accidents), always call 112 directly.
            </p>
          </div>
        </aside>
      </div>
    </PortalLayout>
  );
}

import React, { useState } from "react";
import { Link } from "react-router-dom";
import smartCityBg from "../assets/smart-city-bg.jpg";
import {
  Building2,
  Menu,
  X,
  UserRound,
  ShieldCheck,
  HardHat,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Trash2,
  Leaf,
  Users,
  Route,
  Bot,
  Send,
} from "lucide-react";

const portals = [
  {
    id: "citizen",
    title: "Citizen Portal",
    subtitle: "Report, Track & Engage",
    description:
      "Snap a photo of any civic issue, pin it on the interactive map, and let AI route it to the right department with live SLA tracking.",
    icon: UserRound,
    accent: "from-sky-500 to-blue-600",
    badgeBg: "bg-sky-50 text-sky-700 border-sky-200",
    buttonClass: "bg-sky-600 hover:bg-sky-700 text-white",
    path: "/login",
    cta: "Open Citizen Portal",
    features: [
      "AI-assisted photo & text complaint filing",
      "Interactive Leaflet GPS location pinning",
      "Real-time status timeline & SLA countdown",
      "24/7 AI Civic Assistant & city announcements",
    ],
  },
  {
    id: "officer",
    title: "Field Officer",
    subtitle: "Dispatch & Resolution",
    description:
      "Receive prioritized field assignments, navigate to exact GPS coordinates, update progress, and upload verified completion photos.",
    icon: HardHat,
    accent: "from-amber-500 to-orange-600",
    badgeBg: "bg-amber-50 text-amber-700 border-amber-200",
    buttonClass: "bg-amber-600 hover:bg-amber-700 text-white",
    path: "/officer/login",
    cta: "Open Officer Portal",
    features: [
      "Prioritized job queue with SLA deadlines",
      "Exact GPS coordinates & ward details",
      "Before/after proof-of-work photo upload",
      "Complete work history & performance log",
    ],
  },
  {
    id: "admin",
    title: "Municipal Admin",
    subtitle: "Command & Analytics",
    description:
      "Oversee city-wide operations, assign field officers, monitor SLA compliance, and explore department & ward analytics.",
    icon: ShieldCheck,
    accent: "from-emerald-500 to-teal-600",
    badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    buttonClass: "bg-emerald-600 hover:bg-emerald-700 text-white",
    path: "/admin/login",
    cta: "Open Admin Console",
    features: [
      "Centralized complaint triage & officer dispatch",
      "Recharts executive analytics & ward heatmaps",
      "Ward, department & officer management",
      "City-wide public announcement broadcasting",
    ],
  },
];

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRole, setActiveRole] = useState("citizen");
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! I'm the SmartCity Citizen Assistant. Ask me how to report an issue, track a complaint, or use any portal.",
    },
  ]);

  const quickQuestions = [
    "How do I report a complaint?",
    "How do I track my status?",
    "What issues can I report?",
    "How do I sign in?",
  ];

  const getBotReply = (query) => {
    const q = query.toLowerCase();
    if (q.includes("report") || q.includes("complaint") || q.includes("submit")) {
      return "To report an issue, click 'Launch Citizen Portal' or 'Get Started' to sign in, then go to 'Report Complaint', upload a photo, and pin the location on the map.";
    }
    if (q.includes("track") || q.includes("status") || q.includes("progress")) {
      return "Once signed in to the Citizen Portal, open 'My Complaints' to view real-time status updates, assigned officer details, and SLA timelines.";
    }
    if (q.includes("issue") || q.includes("what") || q.includes("category")) {
      return "You can report road damage/potholes, water supply leaks, streetlight outages, garbage/sanitation issues, and other municipal problems.";
    }
    if (q.includes("sign") || q.includes("login") || q.includes("register") || q.includes("account")) {
      return "Click 'Sign In' at the top right for existing accounts, or 'Get Started' to create a new Citizen account. Field Officers and Admins have dedicated portals below.";
    }
    return "I can help with reporting civic issues, tracking complaint status, and navigating the Citizen, Field Officer, or Municipal Admin portals. Try clicking one of the quick questions or 'Launch Citizen Portal'!";
  };

  const handleSendMessage = (textToSend) => {
    const trimmed = (textToSend ?? chatInput).trim();
    if (!trimmed) return;

    const userMsg = { sender: "user", text: trimmed };
    const botMsg = { sender: "bot", text: getBotReply(trimmed) };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!textToSend) setChatInput("");
  };

  const selectedPortal =
    portals.find((p) => p.id === activeRole) || portals[0];

  return (
    <div className="relative flex h-screen flex-col overflow-hidden text-slate-900 selection:bg-sky-500 selection:text-white">
      <img
        src={smartCityBg}
        alt="Smart City"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/45 to-slate-950/70" />
      {/* ================================= */}
      {/* TRANSPARENT NAVBAR OVER CITY BG */}
      {/* ================================= */}
      <header className="relative z-50 border-b border-white/15 bg-slate-950/30 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-md shadow-sky-500/25 transition-transform group-hover:scale-105">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-white">
                SmartCity
              </span>
              <span className="block text-[11px] font-medium text-slate-200">
                Civic Intelligence Platform
              </span>
            </div>
          </Link>

          <div className="hidden items-center gap-3 md:flex">
            <a
              href="#portals"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-100 transition-colors hover:text-cyan-300"
            >
              Portals
            </a>
            <Link
              to="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:from-cyan-400 hover:to-blue-500"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-white hover:bg-white/10 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              <a
                href="#portals"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Portals
              </a>
              <Link
                to="/login"
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-sky-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Create Citizen Account
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ================================= */}
      {/* SINGLE-SCREEN HERO WITH CITY BG */}
      {/* ================================= */}
      <section className="relative flex flex-1 flex-col justify-center overflow-hidden text-white">
        <div className="relative mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-500/30">
              <Building2 className="h-6 w-6 text-white" />
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Welcome to{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-400 bg-clip-text text-transparent">
                Your City
              </span>
            </h1>

            <p className="mt-3 text-sm font-medium text-cyan-100 drop-shadow sm:text-base">
              Together, we turn every civic voice into cleaner streets, safer neighborhoods, and a smarter tomorrow.
            </p>
          </div>

          {/* 5 Connected Glowing Pillars */}
          <div className="relative mx-auto mt-8 max-w-3xl">
            <div className="pointer-events-none absolute top-6 left-10 right-10 hidden border-t border-dashed border-cyan-300/40 sm:block" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              {[
                { label: "Clean City", icon: Trash2 },
                { label: "Better Infrastructure", icon: Route },
                { label: "Safe City", icon: ShieldCheck },
                { label: "Green City", icon: Leaf },
                { label: "Smart Governance", icon: Users },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.label} className="relative flex flex-col items-center text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-cyan-300/60 bg-slate-900/60 shadow-md shadow-cyan-500/20 backdrop-blur-sm">
                      <Icon className="h-5 w-5 text-cyan-300" />
                    </div>
                    <span className="mt-2 text-xs font-semibold text-slate-100">
                      {pillar.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Compact CTA Row */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition-all hover:from-cyan-400 hover:to-blue-500"
            >
              Launch Citizen Portal
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* ================================= */}
      {/* FOOTER (OVER CITY BG) */}
      {/* ================================= */}
      <footer className="relative border-t border-white/15 bg-slate-950/45 py-3 text-slate-200 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-sky-400" />
            <span className="text-sm font-bold text-white">SmartCity</span>
            <span className="text-xs text-slate-500">• Civic Intelligence Platform</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
            <Link to="/login" className="hover:text-white transition-colors">
              Citizen Login
            </Link>
            <Link to="/officer/login" className="hover:text-white transition-colors">
              Officer Login
            </Link>
            <Link to="/admin/login" className="hover:text-white transition-colors">
              Admin Login
            </Link>
            <Link to="/register" className="hover:text-white transition-colors">
              Register
            </Link>
          </div>
        </div>
      </footer>

      {/* ================================= */}
      {/* FLOATING CITIZEN HELP CHATBOT */}
      {/* ================================= */}
      <div className="fixed bottom-5 right-5 z-50">
        {chatOpen ? (
          <div className="flex h-[440px] w-[340px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-[370px]">
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold">SmartCity Assistant</div>
                  <div className="text-[11px] text-sky-100">Here to clear your queries</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3.5">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-sky-600 text-white"
                        : "border border-slate-200 bg-white text-slate-700 shadow-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {/* Quick Questions */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quickQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSendMessage(q)}
                    className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-medium text-sky-700 transition-colors hover:bg-sky-100"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a question..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-sky-500"
              />
              <button
                type="submit"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-600 text-white hover:bg-sky-700"
                aria-label="Send message"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-sky-600/30 transition-transform hover:scale-105"
          >
            <Bot className="h-5 w-5" />
            <span>Ask SmartCity</span>
          </button>
        )}
      </div>
    </div>
  );
}

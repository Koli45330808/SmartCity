".\src\pages\Home.jsx"
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Building2,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock3,
  ClipboardCheck,
  Droplets,
  HardHat,
  LocateFixed,
  Menu,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  X,
  Zap,
  Bot,
  Lightbulb,
} from "lucide-react";

const features = [
  {
    icon: Camera,
    title: "Report in seconds",
    description:
      "Share civic problems with a photo, description and automatically detected location.",
    tone: "blue",
  },
  {
    icon: Bot,
    title: "AI-powered assistance",
    description:
      "Get help describing civic issues and making your reports clearer and more useful.",
    tone: "violet",
  },
  {
    icon: LocateFixed,
    title: "Location-based reporting",
    description:
      "Help municipal teams identify where an issue has been reported.",
    tone: "cyan",
  },
  {
    icon: Activity,
    title: "Live complaint tracking",
    description:
      "Follow your complaint from submission through review and resolution.",
    tone: "green",
  },
  {
    icon: Bell,
    title: "Timely notifications",
    description:
      "Stay informed when your complaint is reviewed or its status changes.",
    tone: "amber",
  },
  {
    icon: BarChart3,
    title: "Smarter administration",
    description:
      "Give municipal teams tools to manage complaints, officers and civic work.",
    tone: "rose",
  },
];

const workflow = [
  {
    number: "01",
    title: "Report an issue",
    description:
      "Citizens submit a complaint with details, a photo and location.",
    icon: Camera,
  },
  {
    number: "02",
    title: "Review and assign",
    description:
      "Municipal administrators review the report and assign an officer.",
    icon: ClipboardCheck,
  },
  {
    number: "03",
    title: "Action on the ground",
    description:
      "Field officers handle the assigned work and share progress.",
    icon: HardHat,
  },
  {
    number: "04",
    title: "Resolve together",
    description:
      "The completed work is reviewed and the complaint moves toward closure.",
    icon: CheckCircle2,
  },
];

const portals = [
  {
    icon: UserRound,
    title: "Citizen Portal",
    eyebrow: "FOR EVERY RESIDENT",
    description:
      "Report local problems, track your complaints and stay connected with your city.",
    login: "/login",
    color: "blue",
    action: "Citizen Login",
  },
  {
    icon: ShieldCheck,
    title: "Municipal Admin",
    eyebrow: "FOR CITY ADMINISTRATORS",
    description:
      "Review incoming complaints, manage field officers and coordinate civic services.",
    login: "/admin/login",
    color: "violet",
    action: "Admin Login",
  },
  {
    icon: HardHat,
    title: "Field Officer",
    eyebrow: "FOR GROUND TEAMS",
    description:
      "View assigned jobs, update work progress and submit completion evidence.",
    login: "/officer/login",
    color: "green",
    action: "Officer Login",
  },
];

const issueTypes = [
  { icon: Droplets, label: "Water supply" },
  { icon: Trash2, label: "Garbage & waste" },
  { icon: Lightbulb, label: "Street lights" },
  { icon: Building2, label: "Roads & infrastructure" },
];

function Brand({ light = false }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">
        <Building2 size={24} strokeWidth={2.2} />
      </span>
      <span
        className={`text-xl font-extrabold tracking-tight ${
          light ? "text-white" : "text-slate-950"
        }`}
      >
        SmartCity<span className="text-blue-500"> AI</span>
      </span>
    </Link>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900">
      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8">
          <Brand />

          <nav className="hidden items-center gap-8 lg:flex">
            <a href="#features" className="text-sm font-semibold text-slate-600 transition hover:text-blue-600">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-semibold text-slate-600 transition hover:text-blue-600">
              How it works
            </a>
            <a href="#portals" className="text-sm font-semibold text-slate-600 transition hover:text-blue-600">
              Portals
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
            >
              Get started <ArrowUpRight size={17} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-800 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-5 py-5 shadow-xl md:hidden">
            <nav className="flex flex-col gap-1">
              <a onClick={closeMenu} href="#features" className="rounded-xl px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50">
                Features
              </a>
              <a onClick={closeMenu} href="#how-it-works" className="rounded-xl px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50">
                How it works
              </a>
              <a onClick={closeMenu} href="#portals" className="rounded-xl px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50">
                Portals
              </a>
              <Link onClick={closeMenu} to="/login" className="rounded-xl px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50">
                Sign in
              </Link>
              <Link onClick={closeMenu} to="/register" className="mt-2 rounded-xl bg-blue-600 px-4 py-3 text-center font-bold text-white">
                Create an account
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="relative isolate bg-slate-50">
        <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-20 h-96 w-96 rounded-full bg-cyan-200/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-10 lg:py-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-bold text-blue-700 shadow-sm">
              <Sparkles size={16} />
              A smarter way to care for your city
              <span className="ml-1 h-2 w-2 rounded-full bg-emerald-500" />
            </div>

            <h1 className="max-w-2xl text-5xl font-black leading-[1.08] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
              Better cities
              <br />
              start with
              <br />
              <span className="bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
                your voice.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600 sm:text-xl">
              One simple platform to report civic problems, follow every update
              and help build cleaner, safer and smarter communities.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-3 rounded-2xl bg-blue-600 px-7 py-4 text-base font-extrabold text-white shadow-xl shadow-blue-600/25 transition hover:-translate-y-1 hover:bg-blue-700"
              >
                Report a problem <ArrowRight size={20} />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-7 py-4 text-base font-bold text-slate-800 transition hover:border-blue-200 hover:bg-blue-50"
              >
                See how it works <ChevronRight size={19} />
              </a>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-600">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-600" />
                Easy reporting
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-600" />
                Track progress
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-600" />
                Connected teams
              </span>
            </div>
          </div>

          {/* CSS CITY ILLUSTRATION */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-blue-200/60 to-cyan-100/50 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white bg-gradient-to-br from-[#0c2452] via-[#123e83] to-[#087fba] p-5 shadow-2xl shadow-blue-900/20 sm:p-7">
              <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
              <div className="absolute -right-8 -top-12 h-48 w-48 rounded-full border border-white/10" />

              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
                    Connected communities
                  </p>
                  <h2 className="mt-2 text-2xl font-extrabold text-white">
                    Your city, in focus.
                  </h2>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3 text-cyan-200 backdrop-blur">
                  <Activity size={25} />
                </div>
              </div>

              <div className="relative mt-8 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-blue-100">Civic activity</p>
                    <p className="mt-1 text-lg font-bold text-white">Working together</p>
                  </div>
                  <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-200">
                    <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-300" />
                    Connected
                  </span>
                </div>

                <div className="relative mt-5 h-48 overflow-hidden rounded-xl bg-gradient-to-b from-sky-300/30 to-blue-200/10">
                  <div className="absolute inset-x-0 bottom-0 h-12 bg-[#0a2b5c]/60" />
                  <div className="absolute bottom-0 left-[5%] h-24 w-[15%] rounded-t-md bg-[#b6d9ed]/80">
                    <div className="grid h-full grid-cols-2 gap-2 p-2">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <span key={i} className="rounded-sm bg-blue-700/50" />
                      ))}
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-[23%] h-36 w-[19%] rounded-t-md bg-[#e3f2fa]">
                    <div className="grid h-full grid-cols-2 gap-2 p-3">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <span key={i} className="rounded-sm bg-blue-500/40" />
                      ))}
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-[45%] h-28 w-[16%] rounded-t-md bg-[#a7d2e9]">
                    <div className="grid h-full grid-cols-2 gap-2 p-2">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <span key={i} className="rounded-sm bg-blue-700/40" />
                      ))}
                    </div>
                  </div>
                  <div className="absolute bottom-0 right-[5%] h-40 w-[25%] rounded-t-md bg-[#d9edf7]">
                    <div className="grid h-full grid-cols-3 gap-2 p-3">
                      {Array.from({ length: 9 }).map((_, i) => (
                        <span key={i} className="rounded-sm bg-blue-500/40" />
                      ))}
                    </div>
                  </div>

                  <div className="absolute left-[19%] top-[18%] rounded-xl border border-white/30 bg-white px-3 py-2 text-xs font-extrabold text-blue-800 shadow-lg">
                    <MapPinIcon /> Issue reported
                  </div>
                  <div className="absolute right-[8%] top-[12%] flex h-9 w-9 items-center justify-center rounded-full border-4 border-white/30 bg-emerald-400 text-white shadow-lg">
                    <CheckCircle2 size={18} />
                  </div>
                  <div className="absolute left-[48%] top-[55%] h-3 w-3 rounded-full bg-cyan-300 ring-8 ring-cyan-300/20" />
                </div>
              </div>

              <div className="relative mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/10 p-3">
                  <Camera size={18} className="text-cyan-200" />
                  <p className="mt-3 text-xs font-semibold text-blue-100">Report</p>
                  <p className="mt-1 text-sm font-extrabold text-white">An issue</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/10 p-3">
                  <ClipboardCheck size={18} className="text-cyan-200" />
                  <p className="mt-3 text-xs font-semibold text-blue-100">Track</p>
                  <p className="mt-1 text-sm font-extrabold text-white">Progress</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/10 p-3">
                  <CheckCircle2 size={18} className="text-emerald-200" />
                  <p className="mt-3 text-xs font-semibold text-blue-100">Build</p>
                  <p className="mt-1 text-sm font-extrabold text-white">Change</p>
                </div>
              </div>

              <div className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 rounded-full bg-cyan-300/20 blur-2xl" />
            </div>

            <div className="absolute -left-5 top-24 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={21} />
              </span>
              <span>
                <span className="block text-xs font-semibold text-slate-500">Every voice matters</span>
                <span className="block text-sm font-extrabold text-slate-900">Make an impact</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ISSUE CATEGORIES */}
      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-blue-600">
                Your city matters
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                Report the issues that affect everyday life
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {issueTypes.map((item) => {
                const Icon = item.icon;
                return (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-600 sm:text-sm"
                  >
                    <Icon size={15} className="text-blue-600" />
                    {item.label}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="scroll-mt-24 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600">
              One platform. Shared progress.
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
              Technology that works
              <span className="text-blue-600"> for people.</span>
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Everything citizens and municipal teams need to turn reported
              problems into coordinated action.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              const tones = {
                blue: "bg-blue-50 text-blue-600",
                violet: "bg-violet-50 text-violet-600",
                cyan: "bg-cyan-50 text-cyan-600",
                green: "bg-emerald-50 text-emerald-600",
                amber: "bg-amber-50 text-amber-600",
                rose: "bg-rose-50 text-rose-600",
              };
              return (
                <article
                  key={feature.title}
                  className="group rounded-3xl border border-slate-200/80 bg-white p-7 transition duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5"
                >
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${tones[feature.tone]} transition group-hover:scale-105`}>
                    <Icon size={26} />
                  </div>
                  <h3 className="mt-6 text-xl font-extrabold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-3 leading-7 text-slate-600">
                    {feature.description}
                  </p>
                  <div className="mt-5 flex items-center gap-2 text-sm font-bold text-blue-600">
                    Built for better service
                    <ArrowUpRight size={16} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="scroll-mt-24 bg-slate-950 py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-300">
                Simple. Transparent. Connected.
              </span>
              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
                From a reported problem to a real solution.
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
                SmartCity AI connects residents, administrators and field
                teams through one clear complaint management process.
              </p>
              <Link
                to="/register"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white transition hover:bg-blue-500"
              >
                Be part of the change <ArrowRight size={18} />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {workflow.map((step) => {
                const Icon = step.icon;
                return (
                  <article
                    key={step.number}
                    className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 transition hover:border-blue-400/50 hover:bg-white/[0.09]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-black text-blue-400">
                        {step.number}
                      </span>
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-cyan-300">
                        <Icon size={22} />
                      </span>
                    </div>
                    <h3 className="mt-6 text-xl font-extrabold">{step.title}</h3>
                    <p className="mt-3 leading-7 text-slate-300">
                      {step.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* PORTALS */}
      <section id="portals" className="scroll-mt-24 bg-slate-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600">
              Designed for every role
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
              One city. Three connected teams.
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Sign in to the portal that matches your role in making the city better.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {portals.map((portal) => {
              const Icon = portal.icon;
              const themes = {
                blue: {
                  icon: "bg-blue-100 text-blue-700",
                  button: "bg-blue-600 hover:bg-blue-700",
                  line: "bg-blue-500",
                },
                violet: {
                  icon: "bg-violet-100 text-violet-700",
                  button: "bg-violet-600 hover:bg-violet-700",
                  line: "bg-violet-500",
                },
                green: {
                  icon: "bg-emerald-100 text-emerald-700",
                  button: "bg-emerald-600 hover:bg-emerald-700",
                  line: "bg-emerald-500",
                },
              };
              const theme = themes[portal.color];

              return (
                <article
                  key={portal.title}
                  className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className={`absolute inset-x-0 top-0 h-1 ${theme.line}`} />
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${theme.icon}`}>
                    <Icon size={27} />
                  </div>
                  <p className="mt-7 text-[11px] font-extrabold tracking-[0.16em] text-slate-400">
                    {portal.eyebrow}
                  </p>
                  <h3 className="mt-2 text-2xl font-black text-slate-950">
                    {portal.title}
                  </h3>
                  <p className="mt-4 min-h-20 leading-7 text-slate-600">
                    {portal.description}
                  </p>
                  <Link
                    to={portal.login}
                    className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-extrabold text-white transition ${theme.button}`}
                  >
                    {portal.action} <ArrowRight size={18} />
                  </Link>
                </article>
              );
            })}
          </div>

          <p className="mt-9 text-center text-sm font-medium text-slate-600">
            New to SmartCity AI?{" "}
            <Link to="/register" className="font-extrabold text-blue-600 hover:underline">
              Create your citizen account
            </Link>
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-7 py-14 text-center shadow-2xl shadow-blue-900/15 sm:px-14 sm:py-16">
          <div className="absolute -left-20 -top-28 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-40 -right-16 h-96 w-96 rounded-full border border-white/10" />
          <div className="relative mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold text-blue-50">
              <Zap size={16} /> Small actions. Better communities.
            </span>
            <h2 className="mt-6 text-3xl font-black tracking-tight text-white sm:text-5xl">
              Your city deserves to be heard.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-blue-50">
              See a problem in your neighbourhood? Raise your voice and help
              your local teams take action.
            </p>
            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-extrabold text-blue-700 shadow-lg transition hover:-translate-y-1 hover:bg-blue-50"
            >
              Get started today <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Brand light />
            <p className="mt-5 max-w-md leading-7 text-slate-400">
              Connecting citizens and civic teams to make public services
              more responsive, transparent and effective.
            </p>
          </div>

          <div>
            <h3 className="font-extrabold">Explore</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
              <a href="#features" className="transition hover:text-white">Features</a>
              <a href="#how-it-works" className="transition hover:text-white">How it works</a>
              <a href="#portals" className="transition hover:text-white">Portals</a>
            </div>
          </div>

          <div>
            <h3 className="font-extrabold">Quick access</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
              <Link to="/login" className="transition hover:text-white">Citizen Login</Link>
              <Link to="/admin/login" className="transition hover:text-white">Admin Login</Link>
              <Link to="/officer/login" className="transition hover:text-white">Officer Login</Link>
              <Link to="/register" className="transition hover:text-white">Register</Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-center text-xs text-slate-500 sm:px-8 md:flex-row">
            <p>© {new Date().getFullYear()} SmartCity AI. Civic Complaint Management System.</p>
            <p>Building better communities, together.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}

function MapPinIcon() {
  return <span className="mr-1 text-blue-600">●</span>;
}

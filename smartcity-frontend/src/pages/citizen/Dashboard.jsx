import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  PlusCircle,
  ClipboardList,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  MapPin,
  Bot,
  Sparkles,
  RefreshCw,
  Bell,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import {
  PriorityBadge,
  StatusBadge,
  isResolvedStatus,
} from "../../components/StatusBadge";
import { getCurrentUser } from "../../services/authService";
import { getMyComplaints } from "../../services/complaintService";
import { getMyNotifications } from "../../services/notificationService";

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [complaints, setComplaints] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quickPrompt, setQuickPrompt] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const [compData, notifData] = await Promise.all([
        getMyComplaints(),
        getMyNotifications().catch(() => []),
      ]);
      setComplaints(Array.isArray(compData) ? compData : []);
      setNotifications(Array.isArray(notifData) ? notifData : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your dashboard data. Check backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const total = complaints.length;
  const pendingCount = complaints.filter(
    (c) => c.status === "PENDING" || c.status === "VERIFIED"
  ).length;
  const activeCount = complaints.filter(
    (c) =>
      c.status === "ASSIGNED" ||
      c.status === "IN_PROGRESS" ||
      c.status === "COMPLETION_SUBMITTED" ||
      c.status === "REOPENED"
  ).length;
  const resolvedCount = complaints.filter((c) =>
    isResolvedStatus(c.status)
  ).length;

  const waitingConfirmation = complaints.filter(
    (c) => c.status === "WAITING_FOR_CITIZEN"
  );

  const stats = [
    {
      title: "Total Complaints",
      value: total,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Pending Review",
      value: pendingCount,
      icon: Clock,
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "Active Work",
      value: activeCount,
      icon: AlertTriangle,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Resolved / Confirmed",
      value: resolvedCount,
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-700",
    },
  ];

  const recentComplaints = complaints.slice(0, 5);
  const firstName = (user?.fullName || "Citizen").split(" ")[0];

  function handleQuickAi(e) {
    e.preventDefault();
    const text = quickPrompt.trim();
    if (!text) return;
    navigate("/citizen/report", {
      state: { aiPrefill: { description: text } },
    });
  }

  return (
    <PortalLayout
      role="CITIZEN"
      title="Citizen Dashboard"
      subtitle={`Welcome back, ${user?.fullName || "Citizen"}`}
      headerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <Link
            to="/citizen/report"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-800"
          >
            <PlusCircle size={15} />
            Report Issue
          </Link>
        </div>
      }
    >
      <div className="space-y-7">
        {/* Hero welcome banner */}
        <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 p-6 text-white shadow-lg md:p-8">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
              <Sparkles size={13} />
              SmartCity AI Citizen Command
            </p>
            <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">
              Hello, {firstName}!
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Track your live civic reports, confirm completed municipal work, or describe an issue below for instant AI classification.
            </p>
          </div>

          <form
            onSubmit={handleQuickAi}
            className="flex w-full max-w-md flex-col gap-2 rounded-2xl bg-white/10 p-3 backdrop-blur-md sm:flex-row"
          >
            <input
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              placeholder="Describe a street issue to auto-report..."
              className="min-w-0 flex-1 rounded-xl bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-400"
            >
              <Sparkles size={15} />
              AI Report
            </button>
          </form>
        </section>

        {/* Action required banner */}
        {waitingConfirmation.length > 0 && (
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 shrink-0 text-orange-600" size={22} />
              <div>
                <h3 className="font-bold text-orange-950">
                  {waitingConfirmation.length} Complaint(s) Awaiting Your Confirmation
                </h3>
                <p className="mt-0.5 text-sm text-orange-800">
                  Field work has been approved by Municipal Admin. Review the completion proof and confirm if resolved.
                </p>
              </div>
            </div>
            <Link
              to={`/citizen/complaints/${waitingConfirmation[0].id}`}
              className="rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-700"
            >
              Review #{waitingConfirmation[0].id}
            </Link>
          </section>
        )}

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Stats */}
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ title, value, icon: Icon, color }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div className={`mb-4 inline-flex rounded-xl p-3 ${color}`}>
                <Icon size={23} />
              </div>
              <p className="text-sm font-medium text-slate-500">{title}</p>
              <p className="mt-1.5 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : value}
              </p>
            </div>
          ))}
        </section>

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* Recent Complaints */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
              <div>
                <h3 className="text-lg font-bold">Recent Complaints</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Your latest civic submissions from the database
                </p>
              </div>
              <Link
                to="/citizen/complaints"
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
              >
                View All <ArrowUpRight size={16} />
              </Link>
            </div>

            {loading ? (
              <p className="p-8 text-center text-sm text-slate-500">
                Loading your complaints...
              </p>
            ) : recentComplaints.length === 0 ? (
              <div className="p-10 text-center">
                <ClipboardList size={36} className="mx-auto text-slate-300" />
                <p className="mt-3 font-semibold text-slate-700">
                  No complaints reported yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Submit your first civic issue with GPS location and photo.
                </p>
                <Link
                  to="/citizen/report"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white"
                >
                  <PlusCircle size={15} />
                  Report First Issue
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">ID</th>
                      <th className="px-5 py-3.5 font-semibold">Issue</th>
                      <th className="px-5 py-3.5 font-semibold">Location</th>
                      <th className="px-5 py-3.5 font-semibold">Priority</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentComplaints.map((item) => (
                      <tr
                        key={item.id}
                        className="border-t border-slate-100 transition hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-4 font-bold text-blue-700">
                          <Link
                            to={`/citizen/complaints/${item.id}`}
                            className="hover:underline"
                          >
                            #{item.id}
                          </Link>
                        </td>
                        <td className="px-5 py-4">
                          <Link
                            to={`/citizen/complaints/${item.id}`}
                            className="font-semibold text-slate-900 hover:text-blue-700"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {item.category} · {formatDate(item.createdAt)}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600">
                          <span className="flex items-center gap-1">
                            <MapPin size={13} className="shrink-0 text-slate-400" />
                            <span className="max-w-44 truncate">{item.location}</span>
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <PriorityBadge priority={item.priority} />
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={item.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Right sidebar: notifications & AI Assistant card */}
          <div className="space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold">
                  <Bell size={16} className="text-blue-600" />
                  Latest Alerts
                </h3>
                <Link
                  to="/citizen/notifications"
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  View All
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {notifications.slice(0, 3).map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-3 text-xs ${
                      n.read
                        ? "border-slate-100 bg-slate-50/50"
                        : "border-blue-200 bg-blue-50/60"
                    }`}
                  >
                    <p className="font-bold text-slate-900">{n.title}</p>
                    <p className="mt-1 line-clamp-2 text-slate-600">{n.message}</p>
                  </div>
                ))}
                {notifications.length === 0 && (
                  <p className="text-xs text-slate-500">No notifications yet.</p>
                )}
              </div>
            </section>

            <Link
              to="/citizen/assistant"
              className="block rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-700 p-6 text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <Bot size={28} />
              <h3 className="mt-3 text-lg font-bold">SmartCity AI Assistant</h3>
              <p className="mt-1.5 text-xs leading-5 text-blue-100">
                Chat in English, Hindi, or Marathi to track tickets or auto-draft new complaints.
              </p>
            </Link>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}

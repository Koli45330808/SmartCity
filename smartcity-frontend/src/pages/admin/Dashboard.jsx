import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  ArrowUpRight,
  Users,
  BarChart3,
  RefreshCw,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import {
  PriorityBadge,
  StatusBadge,
  isResolvedStatus,
} from "../../components/StatusBadge";
import { getAllAdminComplaints } from "../../services/adminComplaintService";

function formatDate(date) {
  if (!date) return "Not available";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "Not available"
    : parsed.toLocaleString("en-IN");
}

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");
      const data = await getAllAdminComplaints();
      if (!Array.isArray(data)) {
        throw new Error("Invalid complaints response");
      }
      setComplaints(data);
    } catch (err) {
      setError(
        err.response?.status === 403
          ? "Access denied. Please log in as Municipal Admin."
          : err.response?.status === 401
          ? "Your session has expired. Please log in again."
          : "Unable to load dashboard data. Check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const completionReviewQueue = complaints.filter(
    (c) => c.status === "COMPLETION_SUBMITTED"
  ).length;
  const reopenedQueue = complaints.filter(
    (c) => c.status === "REOPENED"
  ).length;

  const stats = [
    {
      title: "Total Complaints",
      value: complaints.length,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Pending Verification",
      value: complaints.filter((c) => c.status === "PENDING").length,
      icon: Clock,
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "Active / In Progress",
      value: complaints.filter(
        (c) =>
          c.status === "VERIFIED" ||
          c.status === "ASSIGNED" ||
          c.status === "IN_PROGRESS" ||
          c.status === "COMPLETION_SUBMITTED" ||
          c.status === "REOPENED"
      ).length,
      icon: Wrench,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Approved / Closed",
      value: complaints.filter((c) => isResolvedStatus(c.status)).length,
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-700",
    },
  ];

  const recentComplaints = [...complaints]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 6);

  return (
    <PortalLayout
      role="MUNICIPAL_ADMIN"
      title="Municipal Admin Dashboard"
      subtitle="City-wide civic operations, dispatch & live monitoring"
      headerActions={
        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      }
    >
      <div className="space-y-7">
        {(completionReviewQueue > 0 || reopenedQueue > 0) && (
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 shrink-0 text-amber-700" size={20} />
              <div className="text-sm text-amber-950">
                <p className="font-bold">Admin Attention Needed</p>
                <p className="mt-0.5 text-amber-800">
                  {completionReviewQueue} completion proof(s) awaiting approval ·{" "}
                  {reopenedQueue} reopened ticket(s) needing resubmission.
                </p>
              </div>
            </div>
            <Link
              to="/admin/complaints"
              className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
            >
              Review Queue
            </Link>
          </section>
        )}

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className={`inline-flex rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
                <p className="mt-4 text-sm font-medium text-slate-500">
                  {stat.title}
                </p>
                <h3 className="mt-1.5 text-3xl font-extrabold">
                  {loading ? "—" : error ? "—" : stat.value}
                </h3>
              </div>
            );
          })}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-6">
            <div>
              <h3 className="text-lg font-bold">Recent City Complaints</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Latest complaints submitted across all municipal wards
              </p>
            </div>
            <Link
              to="/admin/complaints"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
            >
              Manage All
              <ArrowUpRight size={16} />
            </Link>
          </div>

          {loading ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Loading complaints...
            </p>
          ) : error ? (
            <p className="p-8 text-center text-sm text-red-600">
              Complaint data is currently unavailable.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">ID</th>
                    <th className="px-5 py-3.5 font-semibold">Issue</th>
                    <th className="px-5 py-3.5 font-semibold">Location</th>
                    <th className="px-5 py-3.5 font-semibold">Priority</th>
                    <th className="px-5 py-3.5 font-semibold">Reported</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentComplaints.map((complaint) => (
                    <tr
                      key={complaint.id}
                      className="border-t border-slate-100 hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4 font-bold text-blue-700">
                        #{complaint.id}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {complaint.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {complaint.category}
                          {complaint.department ? ` · ${complaint.department}` : ""}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {complaint.location}
                      </td>
                      <td className="px-5 py-4">
                        <PriorityBadge priority={complaint.priority} />
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {formatDate(complaint.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={complaint.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {recentComplaints.length === 0 && (
                <p className="p-8 text-center text-sm text-slate-500">
                  No complaints have been submitted yet.
                </p>
              )}
            </div>
          )}
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <Link
            to="/admin/complaints"
            className="rounded-2xl bg-blue-700 p-6 text-white shadow-sm transition hover:bg-blue-800"
          >
            <ClipboardList size={26} />
            <h3 className="mt-3 text-lg font-bold">Manage Complaints</h3>
            <p className="mt-1 text-xs text-blue-100">
              Verify reports, dispatch field officers, and approve completions.
            </p>
          </Link>

          <Link
            to="/admin/officers"
            className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm transition hover:bg-slate-800"
          >
            <Users size={26} />
            <h3 className="mt-3 text-lg font-bold">Field Officers</h3>
            <p className="mt-1 text-xs text-slate-300">
              Register officers, view active workloads, and manage status.
            </p>
          </Link>

          <Link
            to="/admin/analytics"
            className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white shadow-sm transition hover:opacity-95"
          >
            <BarChart3 size={26} />
            <h3 className="mt-3 text-lg font-bold">Live Analytics</h3>
            <p className="mt-1 text-xs text-indigo-100">
              Explore resolution rates, SLA metrics, and ward insights.
            </p>
          </Link>
        </section>
      </div>
    </PortalLayout>
  );
}

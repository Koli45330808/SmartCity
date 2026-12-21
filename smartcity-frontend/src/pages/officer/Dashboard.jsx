import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Clock3,
  Wrench,
  CheckCircle2,
  MapPin,
  Search,
  ArrowRight,
  CalendarDays,
  History,
  RefreshCw,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import { PriorityBadge, StatusBadge } from "../../components/StatusBadge";
import { getCurrentUser } from "../../services/authService";
import { getMyOfficerJobs } from "../../services/officerComplaintService";

function formatDate(val) {
  if (!val) return "—";
  const d = new Date(val);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

export default function OfficerDashboard() {
  const user = getCurrentUser();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  async function loadJobs() {
    setLoading(true);
    setError("");
    try {
      const data = await getMyOfficerJobs();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load assigned jobs. Check backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesSearch = [job.id, job.title, job.category, job.location].some(
        (val) => String(val ?? "").toLowerCase().includes(query)
      );
      const matchesStatus =
        statusFilter === "All" || job.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [jobs, search, statusFilter]);

  const totalJobs = jobs.length;
  const assignedCount = jobs.filter((j) => j.status === "ASSIGNED").length;
  const inProgressCount = jobs.filter(
    (j) => j.status === "IN_PROGRESS" || j.status === "COMPLETION_SUBMITTED"
  ).length;
  const completedCount = jobs.filter(
    (j) => j.status === "WAITING_FOR_CITIZEN" || j.status === "CLOSED"
  ).length;

  const stats = [
    {
      title: "Total Assigned",
      value: totalJobs,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Ready to Start",
      value: assignedCount,
      icon: Clock3,
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "In Progress / Review",
      value: inProgressCount,
      icon: Wrench,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Approved & Closed",
      value: completedCount,
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-700",
    },
  ];

  return (
    <PortalLayout
      role="FIELD_OFFICER"
      title="Field Officer Dashboard"
      subtitle={`Welcome, ${user?.fullName || "Field Officer"}`}
      headerActions={
        <button
          type="button"
          onClick={loadJobs}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      }
    >
      <div className="space-y-7">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ title, value, icon: Icon, color }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className={`inline-flex rounded-xl p-3 ${color}`}>
                <Icon size={22} />
              </div>
              <p className="mt-4 text-sm text-slate-500">{title}</p>
              <p className="mt-1.5 text-3xl font-extrabold">
                {loading ? "—" : value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_220px]">
          <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-4">
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assigned complaints..."
              className="w-full py-2.5 text-sm outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETION_SUBMITTED">Completion Submitted</option>
            <option value="WAITING_FOR_CITIZEN">Waiting Citizen</option>
            <option value="CLOSED">Closed</option>
            <option value="REOPENED">Reopened</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
            <div>
              <h2 className="text-lg font-bold">My Assigned Complaints</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {filteredJobs.length} complaint(s) found
              </p>
            </div>
            <Link
              to="/officer/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
            >
              View All Jobs
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Complaint</th>
                  <th className="px-5 py-3.5 font-semibold">Location</th>
                  <th className="px-5 py-3.5 font-semibold">Priority</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Reported</th>
                  <th className="px-5 py-3.5 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => (
                  <tr key={job.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="text-xs font-extrabold text-blue-700">#{job.id}</p>
                      <p className="mt-0.5 font-semibold text-slate-900">{job.title}</p>
                      <p className="text-xs text-slate-500">{job.category}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <MapPin size={14} className="shrink-0 text-slate-400" />
                        <span className="max-w-44 truncate">{job.location}</span>
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <PriorityBadge priority={job.priority} />
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        {formatDate(job.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        to={`/officer/jobs/${job.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800"
                      >
                        Open Job
                        <ArrowRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!loading && filteredJobs.length === 0 && (
              <div className="p-10 text-center text-sm text-slate-500">
                No matching assigned complaints found.
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Link
            to="/officer/jobs"
            className="rounded-2xl bg-blue-700 p-6 text-white shadow-sm transition hover:bg-blue-800"
          >
            <ClipboardList size={26} />
            <h3 className="mt-3 text-lg font-bold">Active Field Jobs</h3>
            <p className="mt-1 text-xs text-blue-100">
              Start work, inspect GPS pins, and upload completion proof photos.
            </p>
          </Link>

          <Link
            to="/officer/history"
            className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm transition hover:bg-slate-800"
          >
            <History size={26} />
            <h3 className="mt-3 text-lg font-bold">Work History</h3>
            <p className="mt-1 text-xs text-slate-300">
              Review submitted notes, completion approvals, and audit records.
            </p>
          </Link>
        </div>
      </div>
    </PortalLayout>
  );
}

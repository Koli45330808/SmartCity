import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardCheck,
  CheckCircle2,
  Clock3,
  Search,
  CalendarDays,
  MapPin,
  Wrench,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import AuthenticatedImage from "../../components/AuthenticatedImage";
import { StatusBadge } from "../../components/StatusBadge";
import { getMyOfficerJobs } from "../../services/officerComplaintService";

function formatDate(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

export default function WorkHistory() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  async function loadJobs() {
    setLoading(true);
    setError("");
    try {
      const data = await getMyOfficerJobs();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load work history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  const historyJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return jobs
      .filter((job) => {
        const matchesSearch = [
          job.id,
          job.title,
          job.category,
          job.location,
          job.completionNotes,
        ].some((val) => String(val ?? "").toLowerCase().includes(query));

        const matchesStatus = filter === "All" || job.status === filter;
        return matchesSearch && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0) -
          new Date(a.updatedAt || a.createdAt || 0)
      );
  }, [jobs, search, filter]);

  const inProgressJobs = jobs.filter(
    (j) => j.status === "IN_PROGRESS" || j.status === "COMPLETION_SUBMITTED"
  ).length;
  const completedJobs = jobs.filter(
    (j) => j.status === "WAITING_FOR_CITIZEN" || j.status === "CLOSED"
  ).length;
  const pendingJobs = jobs.filter((j) => j.status === "ASSIGNED").length;

  return (
    <PortalLayout
      role="FIELD_OFFICER"
      title="Inspection & Work History"
      subtitle="Audit trail of assigned jobs, completion notes, and proof photos"
      headerActions={
        <button
          type="button"
          onClick={loadJobs}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      }
    >
      <div className="space-y-6">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              title: "Active / Submitted",
              value: inProgressJobs,
              icon: ClipboardCheck,
              color: "bg-blue-100 text-blue-700",
            },
            {
              title: "Approved & Closed",
              value: completedJobs,
              icon: CheckCircle2,
              color: "bg-emerald-100 text-emerald-700",
            },
            {
              title: "Awaiting Start",
              value: pendingJobs,
              icon: Clock3,
              color: "bg-amber-100 text-amber-700",
            },
          ].map(({ title, value, icon: Icon, color }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className={`inline-flex rounded-xl p-3 ${color}`}>
                <Icon size={22} />
              </div>
              <p className="mt-4 text-sm text-slate-500">{title}</p>
              <p className="mt-1.5 text-3xl font-extrabold">{value}</p>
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
              placeholder="Search work history..."
              className="w-full py-2.5 text-sm outline-none"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none"
          >
            <option value="All">All Jobs</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETION_SUBMITTED">Completion Submitted</option>
            <option value="WAITING_FOR_CITIZEN">Waiting Citizen</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        <div className="space-y-5">
          {historyJobs.map((job) => (
            <div
              key={job.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-extrabold text-blue-700">
                    Complaint #{job.id}
                  </p>
                  <h2 className="mt-1 text-lg font-bold">{job.title}</h2>
                  <p className="text-xs text-slate-500">{job.category}</p>
                </div>
                <StatusBadge status={job.status} />
              </div>

              <div className="mt-4 flex flex-wrap gap-5 text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} />
                  {job.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  Updated: {formatDate(job.updatedAt || job.createdAt)}
                </span>
              </div>

              {job.completionNotes && (
                <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm">
                  <p className="flex items-center gap-2 font-semibold text-emerald-800">
                    <Wrench size={16} />
                    Completion Notes
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-slate-700">
                    {job.completionNotes}
                  </p>
                </div>
              )}

              {job.completionImagePath && (
                <div className="mt-4 max-w-sm">
                  <AuthenticatedImage
                    fileName={job.completionImagePath}
                    alt="Completion proof"
                    className="max-h-48 w-full rounded-xl border bg-slate-50 object-contain"
                  />
                </div>
              )}

              <div className="mt-5 border-t border-slate-100 pt-4">
                <Link
                  to={`/officer/jobs/${job.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:underline"
                >
                  View Job Details
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}

          {!loading && historyJobs.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              No matching work records found.
            </div>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}

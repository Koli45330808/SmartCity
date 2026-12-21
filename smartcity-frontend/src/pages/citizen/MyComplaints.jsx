import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  PlusCircle,
  Search,
  MapPin,
  CalendarDays,
  ArrowRight,
  ClipboardList,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import { PriorityBadge, StatusBadge } from "../../components/StatusBadge";
import { getMyComplaints } from "../../services/complaintService";

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

const STATUS_OPTIONS = [
  { value: "All", label: "All Statuses" },
  { value: "PENDING", label: "Pending Review" },
  { value: "VERIFIED", label: "Verified" },
  { value: "ASSIGNED", label: "Officer Assigned" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETION_SUBMITTED", label: "Completion Submitted" },
  { value: "WAITING_FOR_CITIZEN", label: "Awaiting Confirmation" },
  { value: "CLOSED", label: "Closed" },
  { value: "REOPENED", label: "Reopened" },
  { value: "REJECTED", label: "Rejected" },
];

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchComplaints() {
    setLoading(true);
    setError("");

    try {
      const data = await getMyComplaints();
      if (!Array.isArray(data)) {
        throw new Error("Invalid complaints response");
      }
      setComplaints(data);
    } catch (err) {
      const code = err.response?.status;
      if (code === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (code === 403) {
        setError("You do not have permission to view complaints.");
      } else if (err.code === "ERR_NETWORK") {
        setError("Cannot connect to Spring Boot. Check backend and CORS.");
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load complaints."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchComplaints();
  }, []);

  const filtered = complaints.filter((complaint) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      String(complaint.title || "").toLowerCase().includes(query) ||
      String(complaint.id || "").toLowerCase().includes(query) ||
      String(complaint.category || "").toLowerCase().includes(query) ||
      String(complaint.location || "").toLowerCase().includes(query);

    const matchesStatus = status === "All" || complaint.status === status;
    return matchesSearch && matchesStatus;
  });

  return (
    <PortalLayout
      role="CITIZEN"
      title="My Complaints"
      subtitle="View and track all your reported civic issues"
      headerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchComplaints}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <Link
            to="/citizen/report"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
          >
            <PlusCircle size={15} />
            Report Issue
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_240px]">
          <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-4">
            <Search size={18} className="text-slate-400" />
            <input
              className="w-full py-2.5 text-sm outline-none"
              placeholder="Search by title, category, location or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-3 py-12 text-blue-700">
            <Loader2 size={24} className="animate-spin" />
            Loading complaints...
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700"
          >
            <div className="flex items-center gap-2 text-sm font-medium">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={fetchComplaints}
              className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="text-xs font-semibold text-slate-500">
              Showing {filtered.length} of {complaints.length} complaints
            </p>

            <div className="space-y-4">
              {filtered.map((complaint) => (
                <div
                  key={complaint.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold text-blue-700">
                          Complaint #{complaint.id}
                        </span>
                        <PriorityBadge priority={complaint.priority} />
                        {complaint.department && (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                            {complaint.department}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-2 text-lg font-bold text-slate-900">
                        {complaint.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {complaint.category}
                      </p>
                    </div>

                    <StatusBadge status={complaint.status} />
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm text-slate-600">
                    {complaint.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <div className="flex flex-wrap gap-5">
                      <span className="flex items-center gap-1.5">
                        <MapPin size={14} />
                        {complaint.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        {formatDate(complaint.createdAt)}
                      </span>
                    </div>

                    <Link
                      to={`/citizen/complaints/${complaint.id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:underline"
                    >
                      View Details
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              ))}

              {filtered.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                  <ClipboardList size={38} className="mx-auto text-slate-400" />
                  <h2 className="mt-4 text-lg font-bold">No complaints found</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {complaints.length === 0
                      ? "You haven't reported any civic issues yet."
                      : "Try another search or status filter."}
                  </p>
                  {complaints.length === 0 && (
                    <Link
                      to="/citizen/report"
                      className="mt-5 inline-block rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white"
                    >
                      Report Your First Issue
                    </Link>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </PortalLayout>
  );
}

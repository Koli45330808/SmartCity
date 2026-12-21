
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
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

import { getMyComplaints } from "../../services/complaintService";

const statusColors = {
  PENDING: "bg-amber-100 text-amber-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  RESOLVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
};

const statusLabels = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  REJECTED: "Rejected",
};

function formatDate(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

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
        setError(
          "Your session has expired. Please log in again."
        );
      } else if (code === 403) {
        setError(
          "You do not have permission to view complaints."
        );
      } else if (err.code === "ERR_NETWORK") {
        setError(
          "Cannot connect to Spring Boot. Check backend and CORS."
        );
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
      String(complaint.title || "")
        .toLowerCase()
        .includes(query) ||
      String(complaint.id || "")
        .toLowerCase()
        .includes(query) ||
      String(complaint.category || "")
        .toLowerCase()
        .includes(query);

    const matchesStatus =
      status === "All" || complaint.status === status;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50 p-5 text-slate-900 md:p-10">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/citizen"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              My Complaints
            </h1>

            <p className="mt-2 text-slate-500">
              View and track all your reported civic issues.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchComplaints}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold hover:bg-slate-100 disabled:opacity-60"
            >
              <RefreshCw size={18} />
              Refresh
            </button>

            <Link
              to="/citizen/report"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white"
            >
              <PlusCircle size={19} />
              Report New Issue
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-[1fr_220px]">
          <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-4">
            <Search
              size={20}
              className="text-slate-400"
            />

            <input
              className="w-full py-3 outline-none"
              placeholder="Search by title, category or complaint ID..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />
          </div>

          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value)
            }
            className="rounded-xl border border-slate-300 px-4 py-3 outline-none"
          >
            <option value="All">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        {loading && (
          <div className="mt-10 flex items-center justify-center gap-3 text-blue-700">
            <Loader2
              size={25}
              className="animate-spin"
            />
            Loading complaints...
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700"
          >
            <div className="flex items-center gap-2">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={fetchComplaints}
              className="mt-4 rounded-xl bg-red-600 px-4 py-2 font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="mt-5 text-sm text-slate-500">
              Showing {filtered.length} of{" "}
              {complaints.length} complaints
            </p>

            <div className="mt-6 space-y-4">
              {filtered.map((complaint) => (
                <div
                  key={complaint.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-blue-700">
                        Complaint #{complaint.id}
                      </p>

                      <h2 className="mt-2 text-xl font-bold">
                        {complaint.title}
                      </h2>

                      <p className="mt-2 text-sm text-slate-500">
                        {complaint.category}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusColors[complaint.status] ||
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {statusLabels[complaint.status] ||
                        complaint.status}
                    </span>
                  </div>

                  <p className="mt-4 line-clamp-2 text-sm text-slate-600">
                    {complaint.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-5 text-sm text-slate-500">
                    <span className="flex items-center gap-2">
                      <MapPin size={16} />
                      {complaint.location}
                    </span>

                    <span className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      {formatDate(complaint.createdAt)}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-end border-t border-slate-100 pt-5">
                    <Link
                      to={`/citizen/complaints/${complaint.id}`}
                      className="inline-flex items-center gap-2 font-semibold text-blue-700"
                    >
                      View Details
                      <ArrowRight size={18} />
                    </Link>
                  </div>
                </div>
              ))}

              {filtered.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                  <ClipboardList
                    size={40}
                    className="mx-auto text-slate-400"
                  />

                  <h2 className="mt-4 text-xl font-bold">
                    No complaints found
                  </h2>

                  <p className="mt-2 text-slate-500">
                    {complaints.length === 0
                      ? "You haven't reported any civic issues yet."
                      : "Try another search or status filter."}
                  </p>

                  {complaints.length === 0 && (
                    <Link
                      to="/citizen/report"
                      className="mt-5 inline-block rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white"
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
    </div>
  );
}

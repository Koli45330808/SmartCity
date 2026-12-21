
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  MapPin,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import {
  getMyOfficerJobs,
  startOfficerJob,
} from "../../services/officerComplaintService";

export default function AssignedJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadJobs() {
    setLoading(true);
    setError("");

    try {
      const data = await getMyOfficerJobs();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load assigned complaints."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  // Start assigned work
  async function updateJob(id) {
    setWorkingId(id);
    setError("");
    setMessage("");

    try {
      await startOfficerJob(id);
      setMessage("Job started successfully.");
      await loadJobs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to start complaint."
      );
    } finally {
      setWorkingId(null);
    }
  }

  // Hide only completed complaints
  const activeJobs = jobs.filter(
    (job) => job.status !== "COMPLETED"
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              My Assigned Jobs
            </h1>

            <p className="text-slate-500 mt-2">
              View and manage complaints assigned to you.
            </p>
          </div>

          <button
            onClick={loadJobs}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        {/* Active jobs count */}
        <div className="bg-white border rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <ClipboardList className="text-blue-600" />

            <span className="text-slate-600">
              Active Assigned Jobs
            </span>
          </div>

          <p className="text-3xl font-bold mt-3">
            {activeJobs.length}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 text-red-700 border border-red-200"
          >
            {error}
          </div>
        )}

        {/* Success message */}
        {message && (
          <div
            role="status"
            className="p-4 rounded-xl bg-green-50 text-green-700 border border-green-200"
          >
            {message}
          </div>
        )}

        {/* Jobs */}
        {loading ? (
          <p className="text-slate-500">
            Loading assigned jobs...
          </p>
        ) : activeJobs.length === 0 ? (
          <div className="bg-white rounded-2xl border p-10 text-center">
            <ClipboardList
              size={40}
              className="mx-auto text-slate-400 mb-3"
            />

            <h2 className="font-semibold text-lg">
              No active jobs assigned
            </h2>

            <p className="text-slate-500 mt-2">
              New complaints will appear here after
              the Municipal Admin assigns them to you.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {activeJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white border rounded-2xl p-6 shadow-sm space-y-4"
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="text-sm text-blue-700 font-medium">
                      Complaint #{job.id}
                    </p>

                    <h2 className="text-xl font-bold mt-1">
                      {job.title}
                    </h2>
                  </div>

                  <span className="text-xs font-semibold bg-blue-100 text-blue-700 rounded-full px-3 py-2 h-fit">
                    {job.status?.replaceAll("_", " ")}
                  </span>
                </div>

                <p className="text-slate-600">
                  {job.description}
                </p>

                <div className="space-y-2 text-sm text-slate-500">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} />
                    {job.location || "Location not available"}
                  </div>

                  <div className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    {job.createdAt
                      ? new Date(job.createdAt).toLocaleDateString()
                      : "Date not available"}
                  </div>

                  <p>Category: {job.category || "N/A"}</p>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">

                  {/* Start Work */}
                  {job.status === "ASSIGNED" && (
                    <button
                      disabled={workingId !== null}
                      onClick={() => updateJob(job.id)}
                      className="px-4 py-2 rounded-lg bg-blue-700 text-white disabled:opacity-50"
                    >
                      {workingId === job.id
                        ? "Updating..."
                        : "Start Work"}
                    </button>
                  )}

                  {/* Completion submitted */}
                  {job.status === "COMPLETION_SUBMITTED" && (
                    <span className="px-4 py-2 rounded-lg bg-amber-100 text-amber-700 text-sm font-semibold">
                      Waiting for Admin Approval
                    </span>
                  )}

                  {/* View details */}
                  <Link
                    to={`/officer/jobs/${job.id}`}
                    className="px-4 py-2 border rounded-lg hover:bg-slate-50"
                  >
                    View Details
                  </Link>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

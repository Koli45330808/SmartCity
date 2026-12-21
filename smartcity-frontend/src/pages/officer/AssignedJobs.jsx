import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  MapPin,
  RefreshCw,
  CalendarDays,
  AlertTriangle,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import { PriorityBadge, StatusBadge } from "../../components/StatusBadge";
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
        err.response?.data?.message || "Unable to load assigned complaints."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  async function updateJob(id) {
    setWorkingId(id);
    setError("");
    setMessage("");
    try {
      await startOfficerJob(id);
      setMessage(`Job #${id} started successfully.`);
      await loadJobs();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to start complaint.");
    } finally {
      setWorkingId(null);
    }
  }

  const activeJobs = jobs.filter(
    (job) => job.status !== "CLOSED" && job.status !== "WAITING_FOR_CITIZEN"
  );

  return (
    <PortalLayout
      role="FIELD_OFFICER"
      title="My Assigned Jobs"
      subtitle="View and execute active field assignments"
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
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <ClipboardList className="text-blue-600" />
            <span className="text-sm font-medium text-slate-600">
              Active Assigned Jobs
            </span>
          </div>
          <p className="mt-2 text-3xl font-extrabold">{activeJobs.length}</p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
          >
            {message}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-slate-500">Loading assigned jobs...</p>
        ) : activeJobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <ClipboardList size={38} className="mx-auto mb-3 text-slate-400" />
            <h2 className="text-lg font-bold">No active jobs assigned</h2>
            <p className="mt-1 text-sm text-slate-500">
              New complaints will appear here after the Municipal Admin assigns them to you.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {activeJobs.map((job) => (
              <div
                key={job.id}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-blue-700">
                        Complaint #{job.id}
                      </span>
                      <PriorityBadge priority={job.priority} />
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold">{job.title}</h2>
                  </div>
                  <StatusBadge status={job.status} />
                </div>

                {job.adminResubmissionNotes && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <p className="flex items-center gap-1 font-bold">
                      <AlertTriangle size={14} /> Admin Instructions
                    </p>
                    <p className="mt-1">{job.adminResubmissionNotes}</p>
                  </div>
                )}

                {job.completionReviewReason && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                    <p className="font-bold">Revision Requested</p>
                    <p className="mt-1">{job.completionReviewReason}</p>
                  </div>
                )}

                <p className="line-clamp-2 text-sm text-slate-600">
                  {job.description}
                </p>

                <div className="space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <MapPin size={14} />
                    {job.location || "Location not available"}
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarDays size={14} />
                    {job.createdAt
                      ? new Date(job.createdAt).toLocaleDateString("en-IN")
                      : "Date not available"}
                  </div>
                  <p>Category: {job.category || "N/A"}</p>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  {job.status === "ASSIGNED" && (
                    <button
                      disabled={workingId !== null}
                      onClick={() => updateJob(job.id)}
                      className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-50"
                    >
                      {workingId === job.id ? "Updating..." : "Start Work"}
                    </button>
                  )}

                  {job.status === "COMPLETION_SUBMITTED" && (
                    <span className="rounded-xl bg-amber-100 px-3.5 py-2 text-xs font-semibold text-amber-700">
                      Waiting for Admin Approval
                    </span>
                  )}

                  <Link
                    to={`/officer/jobs/${job.id}`}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold hover:bg-slate-50"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

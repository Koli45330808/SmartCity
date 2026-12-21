
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  Clock,
  CheckCircle2,
  Building2,
  UserRound,
  AlertCircle,
  Loader2,
  RefreshCw,
  Check,
  X,
} from "lucide-react";

import {
  getMyComplaintById,
  confirmComplaintResolution,
} from "../../services/complaintService";

const stages = [
  "Submitted",
  "Verified",
  "In Progress",
  "Completed",
];

const statusLabels = {
  PENDING: "Pending",
  VERIFIED: "Verified",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In Progress",
  COMPLETION_SUBMITTED: "Completion Submitted",
  WAITING_FOR_CITIZEN: "Waiting for Your Confirmation",
  CLOSED: "Closed",
  REOPENED: "Reopened",
  RESOLVED: "Resolved",
  REJECTED: "Rejected",
};

const statusColors = {
  PENDING: "bg-amber-100 text-amber-700",
  VERIFIED: "bg-indigo-100 text-indigo-700",
  ASSIGNED: "bg-indigo-100 text-indigo-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  COMPLETION_SUBMITTED: "bg-purple-100 text-purple-700",
  WAITING_FOR_CITIZEN: "bg-orange-100 text-orange-700",
  CLOSED: "bg-emerald-100 text-emerald-700",
  REOPENED: "bg-red-100 text-red-700",
  RESOLVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
};

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getCompletedStages(status) {
  switch (status) {
    case "CLOSED":
    case "RESOLVED":
      return stages;

    case "WAITING_FOR_CITIZEN":
    case "COMPLETION_SUBMITTED":
      return stages;

    case "IN_PROGRESS":
      return stages.slice(0, 3);

    case "ASSIGNED":
    case "VERIFIED":
      return stages.slice(0, 2);

    default:
      return stages.slice(0, 1);
  }
}

export default function ComplaintDetails() {
  const { id } = useParams();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function loadComplaint() {
    setLoading(true);
    setError("");

    try {
      const result = await getMyComplaintById(id);
      setComplaint(result);
    } catch (err) {
      setComplaint(null);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("You do not have permission to view this complaint.");
      } else if (err.code === "ERR_NETWORK") {
        setError("Cannot connect to Spring Boot. Check backend and CORS.");
      } else {
        setError(
          err.response?.data?.message ||
          "Failed to load complaint details."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComplaint();
  }, [id]);

  async function handleResolutionConfirmation(resolved) {
    const message = resolved
      ? "Are you sure the problem has been resolved?"
      : "Are you sure the problem is still not resolved? This will reopen your complaint.";

    if (!window.confirm(message)) {
      return;
    }

    setActionLoading(true);
    setActionError("");
    setSuccessMessage("");

    try {
      const updatedComplaint = await confirmComplaintResolution(
        id,
        resolved
      );

      setComplaint(updatedComplaint);

      setSuccessMessage(
        resolved
          ? "Thank you! You confirmed that the problem is resolved."
          : "Your complaint has been reopened. The municipal admin will be notified."
      );
    } catch (err) {
      if (err.response?.status === 401) {
        setActionError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setActionError("You are not allowed to update this complaint.");
      } else {
        setActionError(
          err.response?.data?.message ||
          "Unable to submit your response. Please try again."
        );
      }
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-slate-50 text-blue-700">
        <Loader2 size={26} className="animate-spin" />
        Loading complaint details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-10 text-center">
        <AlertCircle size={48} className="mx-auto text-red-600" />

        <h1 className="mt-4 text-2xl font-bold">
          Unable to load complaint
        </h1>

        <p className="mt-3 text-red-700">{error}</p>

        <div className="mt-6 flex justify-center gap-4">
          <button
            onClick={loadComplaint}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-white"
          >
            <RefreshCw size={18} />
            Try Again
          </button>

          <Link
            to="/citizen/complaints"
            className="rounded-xl border border-slate-300 px-5 py-3"
          >
            Back
          </Link>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="min-h-screen bg-slate-50 p-10 text-center">
        <h1 className="text-2xl font-bold">
          Complaint not found
        </h1>

        <p className="mt-3 text-slate-500">
          This complaint does not exist or does not belong to your account.
        </p>

        <Link
          to="/citizen/complaints"
          className="mt-5 inline-block text-blue-700"
        >
          Back to My Complaints
        </Link>
      </div>
    );
  }

  const completedStages = getCompletedStages(complaint.status);

  return (
    <div className="min-h-screen bg-slate-50 p-5 text-slate-900 md:p-10">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/citizen/complaints"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
        >
          <ArrowLeft size={18} />
          Back to My Complaints
        </Link>

        <div className="mt-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-semibold text-blue-700">
              Complaint #{complaint.id}
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              {complaint.title}
            </h1>

            <p className="mt-2 text-slate-500">
              {complaint.category}
            </p>
          </div>

          <span
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              statusColors[complaint.status] ||
              "bg-slate-100 text-slate-700"
            }`}
          >
            {statusLabels[complaint.status] || complaint.status}
          </span>
        </div>

        {complaint.status === "WAITING_FOR_CITIZEN" && (
          <section className="mt-7 rounded-2xl border border-orange-200 bg-orange-50 p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-1 text-orange-700" size={25} />

              <div>
                <h2 className="text-xl font-bold text-orange-900">
                  Confirm Your Complaint Resolution
                </h2>

                <p className="mt-2 text-sm leading-6 text-orange-800">
                  The field officer has submitted the completed work.
                  Please check the work and tell us whether your problem
                  has actually been resolved.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => handleResolutionConfirmation(true)}
                disabled={actionLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Check size={18} />
                )}
                Yes, Problem Resolved
              </button>

              <button
                onClick={() => handleResolutionConfirmation(false)}
                disabled={actionLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X size={18} />
                No, Problem Not Resolved
              </button>
            </div>

            {actionError && (
              <p className="mt-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
                {actionError}
              </p>
            )}
          </section>
        )}

        {successMessage && (
          <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
            {successMessage}
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-7">
              <h2 className="text-xl font-bold">
                Complaint Information
              </h2>

              <p className="mt-5 leading-7 text-slate-600">
                {complaint.description}
              </p>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <MapPin className="text-blue-700" size={20} />
                  <div>
                    <p className="text-sm text-slate-500">Location</p>
                    <p className="font-semibold">{complaint.location}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarDays className="text-blue-700" size={20} />
                  <div>
                    <p className="text-sm text-slate-500">Reported Date</p>
                    <p className="font-semibold">
                      {formatDate(complaint.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Building2 className="text-blue-700" size={20} />
                  <div>
                    <p className="text-sm text-slate-500">Department</p>
                    <p className="font-semibold">
                      {complaint.department || "Not assigned yet"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <UserRound className="text-blue-700" size={20} />
                  <div>
                    <p className="text-sm text-slate-500">Field Officer</p>
                    <p className="font-semibold">
                      {complaint.assignedOfficer?.fullName ||
                        complaint.assignedOfficer?.name ||
                        "Not assigned yet"}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-7">
              <h2 className="text-xl font-bold">
                Complaint Progress
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Current progress based on complaint status.
              </p>

              <div className="mt-8 space-y-7">
                {stages.map((stage, index) => {
                  const done = completedStages.includes(stage);

                  return (
                    <div key={stage} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full ${
                            done
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 size={22} />
                          ) : (
                            <Clock size={20} />
                          )}
                        </div>

                        {index < stages.length - 1 && (
                          <div className="mt-2 h-12 w-0.5 bg-slate-200" />
                        )}
                      </div>

                      <div className="pb-3">
                        <h3 className="font-bold">{stage}</h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {done ? "Completed" : "Not completed yet"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {complaint.status === "REOPENED" && (
                <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  You reported that the problem is not resolved.
                  Your complaint has been reopened for further action.
                </div>
              )}

              {complaint.status === "CLOSED" && (
                <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
                  You confirmed the resolution. This complaint is now closed.
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-bold">Complaint Summary</h2>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Status</span>
                  <span className="font-semibold">
                    {statusLabels[complaint.status] || complaint.status}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Priority</span>
                  <span className="font-semibold">
                    {complaint.priority || "Not assessed"}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Location</span>
                  <span className="max-w-40 text-right font-semibold">
                    {complaint.location}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-blue-50 p-6 text-blue-900">
              <AlertCircle size={24} />

              <h3 className="mt-3 font-bold">Need Assistance?</h3>

              <p className="mt-2 text-sm">
                Contact your municipal office for urgent civic safety issues.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

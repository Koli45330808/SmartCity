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
  Image as ImageIcon,
} from "lucide-react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import PortalLayout from "../../components/PortalLayout";
import AuthenticatedImage from "../../components/AuthenticatedImage";
import { PriorityBadge, StatusBadge } from "../../components/StatusBadge";
import {
  getMyComplaintById,
  confirmComplaintResolution,
} from "../../services/complaintService";

const stages = ["Submitted", "Verified", "In Progress", "Completed"];

function formatDate(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function getCompletedStages(status) {
  switch (status) {
    case "CLOSED":
    case "RESOLVED":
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
          err.response?.data?.message || "Failed to load complaint details."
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

    if (!window.confirm(message)) return;

    setActionLoading(true);
    setActionError("");
    setSuccessMessage("");

    try {
      const updated = await confirmComplaintResolution(id, resolved);
      setComplaint(updated);
      setSuccessMessage(
        resolved
          ? "Thank you! You confirmed that the problem is resolved."
          : "Your complaint has been reopened. The municipal admin will be notified."
      );
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Unable to submit your response. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  }

  const hasCoords =
    Number.isFinite(Number(complaint?.problemLatitude)) &&
    Number.isFinite(Number(complaint?.problemLongitude)) &&
    complaint?.problemLatitude !== null &&
    complaint?.problemLongitude !== null;

  return (
    <PortalLayout
      role="CITIZEN"
      title={complaint ? `Complaint #${complaint.id}` : "Complaint Details"}
      subtitle={complaint?.category || "Civic issue tracking"}
      headerActions={
        <Link
          to="/citizen/complaints"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft size={15} />
          Back to List
        </Link>
      }
    >
      {loading && (
        <div className="flex items-center justify-center gap-3 py-16 text-blue-700">
          <Loader2 size={24} className="animate-spin" />
          Loading complaint details...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle size={40} className="mx-auto text-red-600" />
          <p className="mt-3 font-semibold text-red-700">{error}</p>
          <button
            type="button"
            onClick={loadComplaint}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && !complaint && (
        <div className="rounded-2xl border bg-white p-10 text-center">
          <h2 className="text-xl font-bold">Complaint not found</h2>
          <p className="mt-2 text-sm text-slate-500">
            This complaint does not exist or does not belong to your account.
          </p>
        </div>
      )}

      {!loading && !error && complaint && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-blue-700">
                  #{complaint.id}
                </span>
                <PriorityBadge priority={complaint.priority} />
              </div>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                {complaint.title}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {complaint.category}
                {complaint.department ? ` · ${complaint.department}` : ""}
              </p>
            </div>
            <StatusBadge status={complaint.status} />
          </div>

          {complaint.status === "WAITING_FOR_CITIZEN" && (
            <section className="rounded-2xl border border-orange-200 bg-orange-50 p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 text-orange-700" size={23} />
                <div>
                  <h3 className="text-lg font-bold text-orange-900">
                    Confirm Your Complaint Resolution
                  </h3>
                  <p className="mt-1 text-sm text-orange-800">
                    The field officer has submitted completion proof and Admin approved it. Please inspect the completion photo below and confirm whether your problem is resolved.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  onClick={() => handleResolutionConfirmation(true)}
                  disabled={actionLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {actionLoading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Check size={16} />
                  )}
                  Yes, Problem Resolved
                </button>

                <button
                  onClick={() => handleResolutionConfirmation(false)}
                  disabled={actionLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  <X size={16} />
                  No, Reopen Complaint
                </button>
              </div>

              {actionError && (
                <p className="mt-3 rounded-lg bg-red-100 p-3 text-sm text-red-700">
                  {actionError}
                </p>
              )}
            </section>
          )}

          {successMessage && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
              {successMessage}
            </div>
          )}

          {complaint.rejectionReason && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
              <p className="font-bold">Rejection Reason</p>
              <p className="mt-1">{complaint.rejectionReason}</p>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold">Complaint Information</h3>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {complaint.description}
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 text-blue-700" size={18} />
                    <div>
                      <p className="text-xs text-slate-500">Location</p>
                      <p className="text-sm font-semibold">{complaint.location}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CalendarDays className="mt-0.5 text-blue-700" size={18} />
                    <div>
                      <p className="text-xs text-slate-500">Reported Date</p>
                      <p className="text-sm font-semibold">
                        {formatDate(complaint.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Building2 className="mt-0.5 text-blue-700" size={18} />
                    <div>
                      <p className="text-xs text-slate-500">Department</p>
                      <p className="text-sm font-semibold">
                        {complaint.department || "Municipal Services"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <UserRound className="mt-0.5 text-blue-700" size={18} />
                    <div>
                      <p className="text-xs text-slate-500">Field Officer</p>
                      <p className="text-sm font-semibold">
                        {complaint.assignedOfficerName || "Not assigned yet"}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Photos */}
              {(complaint.originalImagePath || complaint.completionImagePath) && (
                <section className="grid gap-5 sm:grid-cols-2">
                  {complaint.originalImagePath && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold">
                        <ImageIcon size={16} className="text-blue-600" />
                        Reported Problem Photo
                      </h3>
                      <AuthenticatedImage
                        fileName={complaint.originalImagePath}
                        alt="Reported issue"
                        className="max-h-64 w-full rounded-xl bg-slate-50 object-contain"
                      />
                    </div>
                  )}

                  {complaint.completionImagePath && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-sm">
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-emerald-800">
                        <CheckCircle2 size={16} />
                        Completed Work Proof
                      </h3>
                      <AuthenticatedImage
                        fileName={complaint.completionImagePath}
                        alt="Completed work proof"
                        className="max-h-64 w-full rounded-xl bg-white object-contain"
                      />
                      {complaint.completionNotes && (
                        <p className="mt-3 text-xs text-slate-700">
                          <strong>Officer Notes:</strong> {complaint.completionNotes}
                        </p>
                      )}
                    </div>
                  )}
                </section>
              )}

              {/* Map */}
              {hasCoords && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="mb-3 text-sm font-bold">Pinned GPS Location</h3>
                  <div className="overflow-hidden rounded-xl border">
                    <MapContainer
                      center={[
                        Number(complaint.problemLatitude),
                        Number(complaint.problemLongitude),
                      ]}
                      zoom={16}
                      scrollWheelZoom={false}
                      style={{ height: "260px", width: "100%", zIndex: 0 }}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <CircleMarker
                        center={[
                          Number(complaint.problemLatitude),
                          Number(complaint.problemLongitude),
                        ]}
                        radius={10}
                        pathOptions={{
                          color: "#b91c1c",
                          fillColor: "#ef4444",
                          fillOpacity: 0.9,
                          weight: 3,
                        }}
                      >
                        <Popup>{complaint.title}</Popup>
                      </CircleMarker>
                    </MapContainer>
                  </div>
                </section>
              )}
            </div>

            {/* Right Progress Timeline */}
            <aside className="space-y-6">
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold">Progress Timeline</h3>
                <div className="mt-6 space-y-6">
                  {stages.map((stage, index) => {
                    const done = getCompletedStages(complaint.status).includes(
                      stage
                    );
                    return (
                      <div key={stage} className="flex gap-3.5">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-9 w-9 items-center justify-center rounded-full ${
                              done
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 size={18} />
                            ) : (
                              <Clock size={17} />
                            )}
                          </div>
                          {index < stages.length - 1 && (
                            <div className="mt-1.5 h-8 w-0.5 bg-slate-200" />
                          )}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold">{stage}</h4>
                          <p className="text-xs text-slate-500">
                            {done ? "Completed" : "Pending"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </aside>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  CheckCircle2,
  Camera,
  Wrench,
  ClipboardCheck,
  AlertTriangle,
} from "lucide-react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import PortalLayout from "../../components/PortalLayout";
import AuthenticatedImage from "../../components/AuthenticatedImage";
import { PriorityBadge, StatusBadge } from "../../components/StatusBadge";
import {
  getOfficerJobById,
  startOfficerJob,
  submitOfficerCompletion,
} from "../../services/officerComplaintService";

function isValidLocation(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  return (
    latitude !== null &&
    latitude !== undefined &&
    longitude !== null &&
    longitude !== undefined &&
    latitude !== "" &&
    longitude !== "" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function ComplaintLocationMap({
  citizenLatitude,
  citizenLongitude,
  problemLatitude,
  problemLongitude,
}) {
  const hasCitizenLocation = isValidLocation(citizenLatitude, citizenLongitude);
  const hasProblemLocation = isValidLocation(problemLatitude, problemLongitude);

  if (!hasCitizenLocation && !hasProblemLocation) {
    return (
      <div className="mt-6 rounded-2xl border bg-slate-50 p-5 text-sm text-slate-500">
        Location coordinates are not available for this complaint.
      </div>
    );
  }

  const citizenPosition = hasCitizenLocation
    ? [Number(citizenLatitude), Number(citizenLongitude)]
    : null;
  const problemPosition = hasProblemLocation
    ? [Number(problemLatitude), Number(problemLongitude)]
    : null;

  const center =
    hasCitizenLocation && hasProblemLocation
      ? [
          (citizenPosition[0] + problemPosition[0]) / 2,
          (citizenPosition[1] + problemPosition[1]) / 2,
        ]
      : citizenPosition || problemPosition;

  return (
    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-bold">Complaint Locations</h2>
      <div className="mt-3 flex flex-wrap gap-5 text-xs">
        {hasCitizenLocation && (
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            <span className="font-medium">Citizen GPS</span>
          </div>
        )}
        {hasProblemLocation && (
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-600" />
            <span className="font-medium">Problem Location</span>
          </div>
        )}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border">
        <MapContainer
          center={center}
          zoom={hasCitizenLocation && hasProblemLocation ? 13 : 16}
          scrollWheelZoom
          style={{ height: "340px", width: "100%", zIndex: 0 }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {hasCitizenLocation && (
            <CircleMarker
              center={citizenPosition}
              radius={10}
              pathOptions={{
                color: "#1d4ed8",
                fillColor: "#3b82f6",
                fillOpacity: 0.9,
                weight: 3,
              }}
            >
              <Popup>Citizen's Current Location</Popup>
            </CircleMarker>
          )}
          {hasProblemLocation && (
            <CircleMarker
              center={problemPosition}
              radius={10}
              pathOptions={{
                color: "#b91c1c",
                fillColor: "#ef4444",
                fillOpacity: 0.9,
                weight: 3,
              }}
            >
              <Popup>Actual Problem Location</Popup>
            </CircleMarker>
          )}
        </MapContainer>
      </div>
    </div>
  );
}

export default function JobDetails() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [completionNotes, setCompletionNotes] = useState("");
  const [proof, setProof] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadJob() {
    setLoading(true);
    setError("");
    try {
      const data = await getOfficerJobById(id);
      setJob(data);
      if (data?.completionNotes) {
        setCompletionNotes(data.completionNotes);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load job details.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJob();
  }, [id]);

  async function handleStartWork() {
    setWorking(true);
    setError("");
    setMessage("");
    try {
      const updated = await startOfficerJob(id);
      setJob(updated);
      setMessage("Work started successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to start this job.");
    } finally {
      setWorking(false);
    }
  }

  async function handleCompletion(event) {
    event.preventDefault();
    if (!completionNotes.trim()) {
      setError("Please enter completion notes.");
      return;
    }
    if (!proof) {
      setError("Please select a completion proof image.");
      return;
    }
    if (!proof.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }
    if (proof.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      return;
    }

    setWorking(true);
    setError("");
    setMessage("");
    try {
      const updated = await submitOfficerCompletion(
        id,
        proof,
        completionNotes.trim()
      );
      setJob(updated);
      setMessage(
        "Completion submitted successfully. Waiting for Admin approval."
      );
      setProof(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit completion details."
      );
    } finally {
      setWorking(false);
    }
  }

  const status = job?.status?.toUpperCase();

  return (
    <PortalLayout
      role="FIELD_OFFICER"
      title={job ? `Job #${job.id}` : "Job Details"}
      subtitle={job?.title || "Field operations"}
      headerActions={
        <Link
          to="/officer/jobs"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
        >
          <ArrowLeft size={15} />
          Assigned Jobs
        </Link>
      }
    >
      {loading && <p className="p-6 text-sm text-slate-500">Loading job details...</p>}

      {!loading && error && !job && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && job && (
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-blue-700">
                  Complaint #{job.id}
                </span>
                <PriorityBadge priority={job.priority} />
              </div>
              <StatusBadge status={job.status} />
            </div>

            <h1 className="mt-3 text-2xl font-bold">{job.title}</h1>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {job.description}
            </p>

            {job.adminResubmissionNotes && (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle size={16} /> Admin Resubmission Instructions
                </p>
                <p className="mt-1">{job.adminResubmissionNotes}</p>
              </div>
            )}

            {job.completionReviewReason && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                <p className="font-bold">Completion Rejection Feedback</p>
                <p className="mt-1">{job.completionReviewReason}</p>
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h2 className="mb-3 text-sm font-bold">Original Complaint Photo</h2>
              {job.originalImagePath ? (
                <AuthenticatedImage
                  fileName={job.originalImagePath}
                  alt="Original complaint"
                  className="max-h-72 w-full rounded-xl bg-white object-contain"
                />
              ) : (
                <p className="text-xs text-slate-500">
                  No original complaint photo uploaded.
                </p>
              )}
            </div>

            <div className="mt-6 grid gap-4 rounded-2xl bg-slate-50 p-5 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Category</p>
                <p className="mt-1 font-semibold">{job.category || "N/A"}</p>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 shrink-0 text-blue-700" />
                <span>{job.location || "Location not available"}</span>
              </div>
              <div className="flex items-start gap-2">
                <CalendarDays size={16} className="mt-0.5 shrink-0 text-blue-700" />
                <span>
                  {job.createdAt
                    ? new Date(job.createdAt).toLocaleDateString("en-IN")
                    : "Date not available"}
                </span>
              </div>
            </div>

            <ComplaintLocationMap
              citizenLatitude={job.citizenLatitude}
              citizenLongitude={job.citizenLongitude}
              problemLatitude={job.problemLatitude}
              problemLongitude={job.problemLongitude}
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              {message}
            </div>
          )}

          {status === "ASSIGNED" && (
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="flex items-center gap-3">
                <ClipboardCheck className="text-blue-700" size={24} />
                <h2 className="text-xl font-bold">Start Field Work</h2>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Start working on this complaint after reaching the site.
              </p>
              <button
                onClick={handleStartWork}
                disabled={working}
                className="mt-5 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white disabled:opacity-50"
              >
                {working ? "Please wait..." : "Start Work"}
              </button>
            </div>
          )}

          {status === "IN_PROGRESS" && (
            <form
              onSubmit={handleCompletion}
              className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <Wrench className="text-blue-700" size={24} />
                <h2 className="text-xl font-bold">Submit Work Completion</h2>
              </div>

              <label className="mt-5 block text-sm font-semibold">
                Completion Notes
              </label>
              <textarea
                rows={4}
                required
                maxLength={2000}
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                placeholder="Explain the work you completed..."
                className="mt-2 w-full rounded-xl border border-slate-300 p-4 text-sm outline-none focus:border-blue-600"
              />

              <label className="mt-5 block text-sm font-semibold">
                Completion Proof Image
              </label>
              <div className="mt-2 rounded-xl border-2 border-dashed border-slate-300 p-6">
                <Camera size={28} className="mb-2 text-blue-700" />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  required
                  onChange={(e) => setProof(e.target.files?.[0] || null)}
                  className="w-full text-sm"
                />
                {proof && (
                  <p className="mt-2 text-xs text-slate-600">
                    Selected: {proof.name}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={working}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50"
              >
                <CheckCircle2 size={18} />
                {working ? "Submitting..." : "Submit for Admin Approval"}
              </button>
            </form>
          )}

          {(status === "COMPLETION_SUBMITTED" ||
            status === "WAITING_FOR_CITIZEN" ||
            status === "CLOSED") && (
            <div className="rounded-3xl border border-emerald-200 bg-white p-7 shadow-sm">
              <div className="flex items-center gap-3 text-emerald-700">
                <CheckCircle2 size={24} />
                <h2 className="text-xl font-bold">
                  {status === "COMPLETION_SUBMITTED"
                    ? "Waiting for Admin Approval"
                    : "Work Approved"}
                </h2>
              </div>
              <p className="mt-3 text-sm text-slate-600">{job.completionNotes}</p>
              {job.completionImagePath && (
                <div className="mt-5">
                  <AuthenticatedImage
                    fileName={job.completionImagePath}
                    alt="Completion proof"
                    className="max-h-80 w-full rounded-xl bg-slate-50 object-contain"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </PortalLayout>
  );
}

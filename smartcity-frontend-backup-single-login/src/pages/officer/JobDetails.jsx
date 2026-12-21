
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
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import {
  getOfficerJobById,
  startOfficerJob,
  submitOfficerCompletion,
} from "../../services/officerComplaintService";

import AuthenticatedImage from "../../components/AuthenticatedImage";

// Validate latitude and longitude independently.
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

// Map showing citizen GPS and actual problem location.
function ComplaintLocationMap({
  citizenLatitude,
  citizenLongitude,
  problemLatitude,
  problemLongitude,
}) {
  const hasCitizenLocation = isValidLocation(
    citizenLatitude,
    citizenLongitude
  );

  const hasProblemLocation = isValidLocation(
    problemLatitude,
    problemLongitude
  );

  if (!hasCitizenLocation && !hasProblemLocation) {
    return (
      <div className="mt-7 rounded-2xl border bg-slate-50 p-6">
        <h2 className="text-lg font-bold">
          Complaint Locations
        </h2>
        <p className="mt-3 text-sm text-slate-500">
          Location coordinates are not available for this complaint.
        </p>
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
    <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold">
        Complaint Locations
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        The map shows where the citizen reported the complaint and
        where the actual civic problem exists.
      </p>

      {/* MAP LEGEND */}
      <div className="mt-4 flex flex-wrap gap-5 text-sm">
        {hasCitizenLocation && (
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            <span className="font-medium">
              Citizen's Current Location
            </span>
          </div>
        )}

        {hasProblemLocation && (
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-600" />
            <span className="font-medium">
              Actual Problem Location
            </span>
          </div>
        )}
      </div>

      {/* MAP */}
      <div className="mt-5 overflow-hidden rounded-xl border">
        <MapContainer
          center={center}
          zoom={hasCitizenLocation && hasProblemLocation ? 13 : 16}
          scrollWheelZoom={true}
          style={{
            height: "380px",
            width: "100%",
            zIndex: 0,
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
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
              <Popup>
                <strong>Citizen's Current Location</strong>
                <br />
                GPS location where the citizen reported the complaint.
              </Popup>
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
              <Popup>
                <strong>Actual Problem Location</strong>
                <br />
                Exact location where the civic problem exists.
              </Popup>
            </CircleMarker>
          )}
        </MapContainer>
      </div>

      {/* LOCATION DETAILS */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {hasCitizenLocation && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <h3 className="font-bold text-blue-800">
              Citizen's Current Location
            </h3>

            <p className="mt-2 text-sm text-slate-700">
              Latitude: {Number(citizenLatitude).toFixed(6)}
            </p>

            <p className="text-sm text-slate-700">
              Longitude: {Number(citizenLongitude).toFixed(6)}
            </p>

            <a
              href={`https://www.openstreetmap.org/?mlat=${citizenLatitude}&mlon=${citizenLongitude}#map=17/${citizenLatitude}/${citizenLongitude}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-sm font-semibold text-blue-700 underline"
            >
              Open citizen location
            </a>
          </div>
        )}

        {hasProblemLocation && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <h3 className="font-bold text-red-800">
              Actual Problem Location
            </h3>

            <p className="mt-2 text-sm text-slate-700">
              Latitude: {Number(problemLatitude).toFixed(6)}
            </p>

            <p className="text-sm text-slate-700">
              Longitude: {Number(problemLongitude).toFixed(6)}
            </p>

            <a
              href={`https://www.openstreetmap.org/?mlat=${problemLatitude}&mlon=${problemLongitude}#map=17/${problemLatitude}/${problemLongitude}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-sm font-semibold text-red-700 underline"
            >
              Open actual problem location
            </a>
          </div>
        )}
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
      setError(
        err.response?.data?.message || "Unable to load job details."
      );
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
      setError(
        err.response?.data?.message || "Unable to start this job."
      );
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
        err.response?.data?.message ||
          "Unable to submit completion details."
      );
    } finally {
      setWorking(false);
    }
  }

  if (loading) {
    return <div className="p-8">Loading job details...</div>;
  }

  if (error && !job) {
    return (
      <div className="p-8">
        <p className="text-red-600">{error}</p>
        <Link to="/officer/jobs" className="text-blue-700">
          Back to Assigned Jobs
        </Link>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="p-8">
        Job not found or not assigned to you.
      </div>
    );
  }

  const status = job.status?.toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 p-4 text-slate-900 md:p-9">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/officer/jobs"
          className="inline-flex items-center gap-2 font-semibold text-blue-700"
        >
          <ArrowLeft size={18} />
          Back to Assigned Jobs
        </Link>

        {/* COMPLAINT DETAILS */}
        <div className="mt-8 rounded-3xl border bg-white p-6 shadow-sm md:p-9">
          <p className="font-semibold text-blue-700">
            Complaint #{job.id}
          </p>

          <h1 className="mt-3 text-3xl font-bold">{job.title}</h1>

          <span className="mt-5 inline-block rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            {status?.replaceAll("_", " ")}
          </span>

          <p className="mt-7 leading-8 text-slate-600">
            {job.description}
          </p>

          {/* ORIGINAL COMPLAINT PHOTO */}
          <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="mb-3 text-lg font-bold">
              Original Complaint Photo
            </h2>

            {job.originalImagePath ? (
              <AuthenticatedImage
                fileName={job.originalImagePath}
                alt="Original complaint"
                className="max-h-80 w-full rounded-xl bg-white object-contain"
              />
            ) : (
              <p className="text-sm text-slate-500">
                No original complaint photo uploaded.
              </p>
            )}
          </div>

          <div className="mt-7 grid gap-5 rounded-2xl bg-slate-50 p-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">Category</p>
              <p className="mt-1 font-semibold">
                {job.category || "N/A"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <MapPin size={20} className="text-blue-700" />
              {job.location || "Location not available"}
            </div>

            <div className="flex items-center gap-3">
              <CalendarDays size={20} className="text-blue-700" />
              {job.createdAt
                ? new Date(job.createdAt).toLocaleDateString()
                : "Date not available"}
            </div>
          </div>

          {/* CITIZEN AND ACTUAL PROBLEM LOCATIONS */}
          <ComplaintLocationMap
            citizenLatitude={job.citizenLatitude}
            citizenLongitude={job.citizenLongitude}
            problemLatitude={job.problemLatitude}
            problemLongitude={job.problemLongitude}
          />
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl bg-red-50 p-4 text-red-700"
          >
            {error}
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {message && (
          <div
            role="status"
            className="mt-6 rounded-xl bg-green-50 p-4 text-green-700"
          >
            {message}
          </div>
        )}

        {/* START WORK */}
        {status === "ASSIGNED" && (
          <div className="mt-7 rounded-3xl border bg-white p-7">
            <div className="flex items-center gap-3">
              <ClipboardCheck className="text-blue-700" size={27} />
              <h2 className="text-2xl font-bold">
                Start Field Work
              </h2>
            </div>

            <p className="mt-3 text-slate-600">
              Start working on this complaint after reaching the location.
            </p>

            <button
              onClick={handleStartWork}
              disabled={working}
              className="mt-5 rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white disabled:opacity-50"
            >
              {working ? "Please wait..." : "Start Work"}
            </button>
          </div>
        )}

        {/* SUBMIT COMPLETION */}
        {status === "IN_PROGRESS" && (
          <form
            onSubmit={handleCompletion}
            className="mt-7 rounded-3xl border bg-white p-7"
          >
            <div className="flex items-center gap-3">
              <Wrench className="text-blue-700" size={27} />
              <h2 className="text-2xl font-bold">
                Submit Work Completion
              </h2>
            </div>

            <label className="mt-6 block font-semibold">
              Completion Notes
            </label>

            <textarea
              rows={5}
              required
              maxLength={2000}
              value={completionNotes}
              onChange={(e) => setCompletionNotes(e.target.value)}
              placeholder="Explain the work you completed..."
              className="mt-3 w-full rounded-xl border border-slate-300 p-4"
            />

            <label className="mt-6 block font-semibold">
              Completion Proof Image
            </label>

            <div className="mt-3 rounded-xl border-2 border-dashed border-slate-300 p-6">
              <Camera size={30} className="mb-3 text-blue-700" />

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                required
                onChange={(e) =>
                  setProof(e.target.files?.[0] || null)
                }
                className="w-full text-sm"
              />

              {proof && (
                <p className="mt-3 text-sm text-slate-600">
                  Selected: {proof.name}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={working}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
            >
              <CheckCircle2 size={20} />
              {working
                ? "Submitting..."
                : "Submit for Admin Approval"}
            </button>
          </form>
        )}

        {/* WAITING FOR ADMIN APPROVAL */}
        {status === "COMPLETION_SUBMITTED" && (
          <div className="mt-7 rounded-3xl border border-amber-200 bg-white p-7">
            <h2 className="text-2xl font-bold text-amber-700">
              Waiting for Admin Approval
            </h2>

            <p className="mt-4 text-slate-600">
              {job.completionNotes}
            </p>

            {/* COMPLETION PHOTO */}
            <div className="mt-6">
              <h3 className="mb-3 font-bold">
                Submitted Completion Photo
              </h3>

              {job.completionImagePath ? (
                <AuthenticatedImage
                  fileName={job.completionImagePath}
                  alt="Officer completion proof"
                  className="max-h-80 w-full rounded-xl bg-slate-50 object-contain"
                />
              ) : (
                <p className="text-sm text-slate-500">
                  No completion photo available.
                </p>
              )}
            </div>

            <p className="mt-3 text-sm text-slate-500">
              Submitted:{" "}
              {job.completionSubmittedAt
                ? new Date(job.completionSubmittedAt).toLocaleString()
                : "Date not available"}
            </p>
          </div>
        )}

        {/* COMPLETED */}
        {status === "COMPLETED" && (
          <div className="mt-7 rounded-3xl border border-green-200 bg-white p-7">
            <div className="flex items-center gap-3 text-green-700">
              <CheckCircle2 size={30} />
              <h2 className="text-2xl font-bold">
                Work Approved
              </h2>
            </div>

            <p className="mt-4 text-slate-600">
              {job.completionNotes}
            </p>

            {/* APPROVED COMPLETION PHOTO */}
            <div className="mt-6">
              <h3 className="mb-3 font-bold">
                Completion Photo
              </h3>

              {job.completionImagePath ? (
                <AuthenticatedImage
                  fileName={job.completionImagePath}
                  alt="Approved completion proof"
                  className="max-h-80 w-full rounded-xl bg-slate-50 object-contain"
                />
              ) : (
                <p className="text-sm text-slate-500">
                  No completion photo available.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

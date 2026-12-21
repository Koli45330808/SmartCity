
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  Search,
  RefreshCw,
  MapPin,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  UserRoundPlus,
  Loader2,
  ClipboardList,
  Image as ImageIcon,
  Navigation,
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import {
  getAllAdminComplaints,
  verifyAdminComplaint,
  rejectAdminComplaint,
  assignAdminComplaint,
  approveAdminCompletion,
  rejectAdminCompletion,
  resubmitAdminComplaint,
} from "../../services/adminComplaintService";

import { getOfficers } from "../../services/adminOfficerService";
import AuthenticatedImage from "../../components/AuthenticatedImage";

const statuses = [
  "All",
  "PENDING",
  "VERIFIED",
  "ASSIGNED",
  "IN_PROGRESS",
  "COMPLETION_SUBMITTED",
  "WAITING_FOR_CITIZEN",
  "CLOSED",
  "REOPENED",
  "REJECTED",
];

function normalizeStatus(status) {
  return String(status ?? "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_");
}

function formatStatus(status) {
  return normalizeStatus(status)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString("en-IN");
}

function getErrorMessage(error) {
  const status = error.response?.status;

  if (status === 401) {
    return "Session expired. Please log in again.";
  }

  if (status === 403) {
    return "Access denied. Log in as Municipal Admin.";
  }

  if (status === 404) {
    return "API endpoint or resource not found.";
  }

  if (status === 409) {
    return (
      error.response?.data?.message ||
      "Action not allowed for the current complaint status."
    );
  }

  if (status === 400) {
    return (
      error.response?.data?.message ||
      "Invalid request. Check the details."
    );
  }

  if (error.code === "ERR_NETWORK") {
    return "Cannot connect to backend.";
  }

  return (
    error.response?.data?.message ||
    error.response?.data?.detail ||
    error.message ||
    "Something went wrong."
  );
}

function isOfficerActive(officer) {
  return (
    officer.active === true ||
    officer.active === 1 ||
    officer.active === "1" ||
    String(officer.active).toLowerCase() === "true"
  );
}

/* CHECK WHETHER A COORDINATE PAIR IS VALID */
function isValidCoordinate(latitude, longitude) {
  if (
    latitude === null ||
    latitude === undefined ||
    latitude === "" ||
    longitude === null ||
    longitude === undefined ||
    longitude === ""
  ) {
    return false;
  }

  const lat = Number(latitude);
  const lng = Number(longitude);

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/* TWO-LOCATION COMPLAINT MAP */
function ComplaintLocationMap({
  citizenLatitude,
  citizenLongitude,
  problemLatitude,
  problemLongitude,
}) {
  const citizenValid = isValidCoordinate(
    citizenLatitude,
    citizenLongitude
  );

  const problemValid = isValidCoordinate(
    problemLatitude,
    problemLongitude
  );

  if (!citizenValid && !problemValid) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-center gap-2 font-semibold text-amber-800">
          <MapPin size={20} />
          Location Information Unavailable
        </div>

        <p className="mt-2 text-sm text-amber-700">
          No valid GPS coordinates were saved for this complaint.
        </p>
      </div>
    );
  }

  const citizenPosition = citizenValid
    ? [Number(citizenLatitude), Number(citizenLongitude)]
    : null;

  const problemPosition = problemValid
    ? [Number(problemLatitude), Number(problemLongitude)]
    : null;

  const positions = [
    citizenPosition,
    problemPosition,
  ].filter(Boolean);

  const center = [
    positions.reduce((sum, point) => sum + point[0], 0) /
      positions.length,
    positions.reduce((sum, point) => sum + point[1], 0) /
      positions.length,
  ];

  const bounds =
    positions.length > 1 ? positions : undefined;

  const citizenLat = Number(citizenLatitude);
  const citizenLng = Number(citizenLongitude);
  const problemLat = Number(problemLatitude);
  const problemLng = Number(problemLongitude);

  return (
    <div className="overflow-hidden rounded-xl border bg-white">
      <div className="border-b p-4">
        <h3 className="flex items-center gap-2 font-bold">
          <MapPin size={19} className="text-blue-700" />
          Citizen and Problem Locations
        </h3>

        <div className="mt-4 space-y-4">
          {citizenValid && (
            <div className="rounded-lg bg-blue-50 p-3">
              <p className="font-semibold text-blue-800">
                <span className="mr-2 inline-block h-3 w-3 rounded-full bg-blue-600" />
                Citizen Current Location
              </p>

              <p className="mt-2 text-sm text-slate-700">
                Latitude: {citizenLat.toFixed(6)}
              </p>

              <p className="text-sm text-slate-700">
                Longitude: {citizenLng.toFixed(6)}
              </p>
            </div>
          )}

          {problemValid && (
            <div className="rounded-lg bg-red-50 p-3">
              <p className="font-semibold text-red-800">
                <span className="mr-2 inline-block h-3 w-3 rounded-full bg-red-600" />
                Actual Problem Location
              </p>

              <p className="mt-2 text-sm text-slate-700">
                Latitude: {problemLat.toFixed(6)}
              </p>

              <p className="text-sm text-slate-700">
                Longitude: {problemLng.toFixed(6)}
              </p>
            </div>
          )}
        </div>
      </div>

      <MapContainer
        key={`${citizenLatitude}-${citizenLongitude}-${problemLatitude}-${problemLongitude}`}
        center={center}
        bounds={bounds}
        boundsOptions={{ padding: [35, 35], maxZoom: 16 }}
        zoom={positions.length > 1 ? undefined : 16}
        scrollWheelZoom={true}
        style={{
          height: "350px",
          width: "100%",
          zIndex: 1,
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {citizenValid && (
          <CircleMarker
            center={citizenPosition}
            radius={10}
            pathOptions={{
              color: "#1d4ed8",
              fillColor: "#3b82f6",
              fillOpacity: 0.95,
              weight: 3,
            }}
          >
            <Popup>
              <strong>Citizen Current Location</strong>
              <br />
              Latitude: {citizenLat.toFixed(6)}
              <br />
              Longitude: {citizenLng.toFixed(6)}
            </Popup>
          </CircleMarker>
        )}

        {problemValid && (
          <CircleMarker
            center={problemPosition}
            radius={10}
            pathOptions={{
              color: "#b91c1c",
              fillColor: "#ef4444",
              fillOpacity: 0.95,
              weight: 3,
            }}
          >
            <Popup>
              <strong>Actual Problem Location</strong>
              <br />
              Latitude: {problemLat.toFixed(6)}
              <br />
              Longitude: {problemLng.toFixed(6)}
            </Popup>
          </CircleMarker>
        )}
      </MapContainer>

      <div className="space-y-2 border-t p-4">
        {citizenValid && (
          <a
            href={`https://www.openstreetmap.org/?mlat=${citizenLat}&mlon=${citizenLng}#map=17/${citizenLat}/${citizenLng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm font-semibold text-blue-700 hover:underline"
          >
            Open Citizen Location in OpenStreetMap
          </a>
        )}

        {problemValid && (
          <a
            href={`https://www.openstreetmap.org/?mlat=${problemLat}&mlon=${problemLng}#map=17/${problemLat}/${problemLng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm font-semibold text-red-700 hover:underline"
          >
            Open Problem Location in OpenStreetMap
          </a>
        )}
      </div>
    </div>
  );
}

export default function ManageComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [officers, setOfficers] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [selected, setSelected] = useState(null);

  const [reason, setReason] = useState("");
  const [officerId, setOfficerId] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [officersLoading, setOfficersLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [officerError, setOfficerError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedStatus = normalizeStatus(selected?.status);

  const activeOfficers = useMemo(
    () => officers.filter(isOfficerActive),
    [officers]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return complaints.filter((complaint) => {
      const matchesSearch = [
        complaint.id,
        complaint.title,
        complaint.category,
        complaint.location,
        complaint.description,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );

      return (
        matchesSearch &&
        (filter === "All" ||
          normalizeStatus(complaint.status) === filter)
      );
    });
  }, [complaints, search, filter]);

  async function loadOfficers() {
    setOfficersLoading(true);
    setOfficerError("");

    try {
      const data = await getOfficers();

      if (!Array.isArray(data)) {
        throw new Error("Invalid officers response.");
      }

      setOfficers(data);
    } catch (err) {
      setOfficers([]);
      setOfficerError(getErrorMessage(err));
    } finally {
      setOfficersLoading(false);
    }
  }

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const data = await getAllAdminComplaints();

      if (!Array.isArray(data)) {
        throw new Error("Invalid complaints response.");
      }

      setComplaints(data);

      setSelected((previous) =>
        previous
          ? data.find(
              (item) => String(item.id) === String(previous.id)
            ) || null
          : null
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    loadOfficers();
  }, []);

  function openComplaint(complaint) {
    setSelected(complaint);
    setReason("");
    setOfficerId("");
    setAdminNotes("");
    setActionError("");
    setSuccess("");

    if (normalizeStatus(complaint.status) === "VERIFIED") {
      loadOfficers();
    }
  }

  function closeComplaint() {
    if (saving) return;

    setSelected(null);
    setReason("");
    setOfficerId("");
    setAdminNotes("");
    setActionError("");
    setSuccess("");
  }

  async function performAction(action) {
    if (!selected || saving) return;

    if (
      ["reject", "rejectCompletion"].includes(action) &&
      !reason.trim()
    ) {
      setActionError("Please enter a reason.");
      return;
    }

    if (action === "assign" && !officerId) {
      setActionError("Please select a field officer.");
      return;
    }

    if (action === "resubmit" && !adminNotes.trim()) {
      setActionError(
        "Please enter instructions for the field officer."
      );
      return;
    }

    if (
      action === "resubmit" &&
      !selected.assignedOfficerId
    ) {
      setActionError(
        "No previously assigned officer is available for this complaint."
      );
      return;
    }

    setSaving(true);
    setActionError("");
    setSuccess("");

    try {
      let updated;

      switch (action) {
        case "verify":
          updated = await verifyAdminComplaint(selected.id);
          break;

        case "reject":
          updated = await rejectAdminComplaint(
            selected.id,
            reason.trim()
          );
          break;

        case "assign":
          updated = await assignAdminComplaint(
            selected.id,
            Number(officerId)
          );
          break;

        case "approveCompletion":
          updated = await approveAdminCompletion(selected.id);
          break;

        case "rejectCompletion":
          updated = await rejectAdminCompletion(
            selected.id,
            reason.trim()
          );
          break;

        case "resubmit":
          updated = await resubmitAdminComplaint(
            selected.id,
            adminNotes.trim()
          );
          break;

        default:
          return;
      }

      if (!updated || updated.id == null) {
        throw new Error("Invalid response from backend.");
      }

      setComplaints((previous) =>
        previous.map((item) =>
          String(item.id) === String(updated.id)
            ? updated
            : item
        )
      );

      setSelected(updated);

      const messages = {
        verify: "Complaint verified successfully.",
        reject: "Complaint rejected successfully.",
        assign: "Field officer assigned successfully.",
        approveCompletion:
          "Work approved. Citizen can now confirm resolution.",
        rejectCompletion:
          "Completion rejected. Complaint returned for further work.",
        resubmit:
          "Complaint resubmitted to the previously assigned officer successfully.",
      };

      setSuccess(messages[action]);

      setReason("");
      setOfficerId("");
      setAdminNotes("");

      if (action === "verify") {
        await loadOfficers();
      }
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const statusColors = {
    PENDING: "bg-amber-100 text-amber-700",
    VERIFIED: "bg-cyan-100 text-cyan-700",
    ASSIGNED: "bg-indigo-100 text-indigo-700",
    IN_PROGRESS: "bg-purple-100 text-purple-700",
    COMPLETION_SUBMITTED: "bg-orange-100 text-orange-700",
    WAITING_FOR_CITIZEN: "bg-blue-100 text-blue-700",
    CLOSED: "bg-emerald-100 text-emerald-700",
    REOPENED: "bg-red-100 text-red-700",
    REJECTED: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 text-slate-900 md:p-8">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
        >
          <ArrowLeft size={18} />
          Back to Admin Dashboard
        </Link>

        {/* PAGE HEADER */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Manage Complaints
            </h1>

            <p className="mt-2 text-slate-500">
              Review complaints and assign jobs to field officers.
            </p>
          </div>

          <button
            onClick={() => {
              loadData();
              loadOfficers();
            }}
            disabled={loading || saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="mt-7 grid gap-4 rounded-2xl border bg-white p-5 shadow-sm md:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border px-4">
            <Search size={18} className="text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search complaints..."
              className="w-full py-3 outline-none"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border bg-white px-4 py-3"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === "All"
                  ? "All Statuses"
                  : formatStatus(status)}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {officerError && (
          <div className="mt-5 rounded-xl bg-amber-50 p-4 text-amber-800">
            Could not load officers: {officerError}
          </div>
        )}

        {/* COMPLAINT TABLE */}
        <div className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="text-xl font-bold">
              City Complaints ({filtered.length})
            </h2>
          </div>

          {loading ? (
            <div className="flex justify-center gap-3 p-12 text-slate-500">
              <Loader2 size={22} className="animate-spin" />
              Loading complaints...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    {[
                      "ID / Title / Action",
                      "Category",
                      "Location",
                      "Status",
                      "Reported",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-5 py-4 font-semibold"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((complaint) => {
                    const status = normalizeStatus(
                      complaint.status
                    );

                    return (
                      <tr
                        key={complaint.id}
                        className="border-t hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-bold text-blue-700">
                            #{complaint.id}
                          </p>

                          <p className="mt-1 max-w-xs break-words font-medium">
                            {complaint.title}
                          </p>

                          <button
                            onClick={() => openComplaint(complaint)}
                            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white"
                          >
                            <Eye size={16} />
                            Review
                          </button>
                        </td>

                        <td className="px-5 py-4">
                          {complaint.category}
                        </td>

                        <td className="px-5 py-4">
                          <span className="flex items-center gap-2">
                            <MapPin size={16} />
                            {complaint.location}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              statusColors[status] ||
                              "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {formatStatus(status)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {formatDate(complaint.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {!error && filtered.length === 0 && (
                <div className="p-12 text-center text-slate-500">
                  <ClipboardList
                    size={38}
                    className="mx-auto mb-3"
                  />
                  No matching complaints found.
                </div>
              )}
            </div>
          )}
        </div>

        {/* COMPLAINT REVIEW MODAL */}
        {selected && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={closeComplaint}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Complaint review"
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl md:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              {/* MODAL HEADER */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-blue-700">
                    Complaint #{selected.id}
                  </p>

                  <h2 className="mt-2 text-2xl font-bold">
                    {selected.title}
                  </h2>
                </div>

                <button
                  onClick={closeComplaint}
                  disabled={saving}
                  className="rounded-full p-2 hover:bg-slate-100"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="mt-4">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                    statusColors[selectedStatus] ||
                    "bg-slate-100 text-slate-700"
                  }`}
                >
                  {formatStatus(selectedStatus)}
                </span>
              </div>

              {actionError && (
                <div className="mt-4 rounded-xl bg-red-50 p-4 text-red-700">
                  {actionError}
                </div>
              )}

              {success && (
                <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-emerald-700">
                  {success}
                </div>
              )}

              {/* COMPLAINT DETAILS */}
              <div className="mt-6">
                <h3 className="text-lg font-bold">
                  Complaint Details
                </h3>

                <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-600">
                  {selected.description}
                </p>

                <div className="mt-4 space-y-3 rounded-xl bg-slate-50 p-5 text-sm">
                  <p>
                    <strong>Category:</strong>{" "}
                    {selected.category}
                  </p>

                  <p>
                    <strong>Location:</strong>{" "}
                    {selected.location}
                  </p>

                  <p>
                    <strong>Reported:</strong>{" "}
                    {formatDate(selected.createdAt)}
                  </p>

                  <p>
                    <strong>Assigned Officer:</strong>{" "}
                    {selected.assignedOfficerName || "Not assigned"}
                  </p>

                  {/* TWO LOCATION MAP */}
                  <div className="pt-2">
                    <ComplaintLocationMap
                      citizenLatitude={selected.citizenLatitude}
                      citizenLongitude={selected.citizenLongitude}
                      problemLatitude={selected.problemLatitude}
                      problemLongitude={selected.problemLongitude}
                    />
                  </div>

                  {/* ORIGINAL COMPLAINT PHOTO */}
                  <div className="rounded-xl border bg-white p-4">
                    <h3 className="mb-3 flex items-center gap-2 font-bold">
                      <ImageIcon size={18} />
                      Original Complaint Photo
                    </h3>

                    {selected.originalImagePath ? (
                      <AuthenticatedImage
                        fileName={selected.originalImagePath}
                        alt="Original complaint"
                        className="max-h-80 w-full rounded-xl bg-slate-50 object-contain"
                      />
                    ) : (
                      <p className="text-sm text-slate-500">
                        No original complaint photo uploaded.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* PENDING: VERIFY OR REJECT */}
              {selectedStatus === "PENDING" && (
                <div className="mt-5 space-y-4">
                  <button
                    onClick={() => performAction("verify")}
                    disabled={saving}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                  >
                    <CheckCircle2 size={18} />
                    Verify Complaint
                  </button>

                  <div className="rounded-xl border p-4">
                    <label className="font-semibold">
                      Rejection Reason
                    </label>

                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={3}
                      maxLength={1000}
                      disabled={saving}
                      className="mt-2 w-full rounded-lg border p-3"
                      placeholder="Explain why the complaint is rejected..."
                    />

                    <button
                      onClick={() => performAction("reject")}
                      disabled={saving || !reason.trim()}
                      className="mt-3 flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                    >
                      <XCircle size={18} />
                      Reject Complaint
                    </button>
                  </div>
                </div>
              )}

              {/* VERIFIED: ASSIGN OFFICER */}
              {selectedStatus === "VERIFIED" && (
                <div className="mt-5 rounded-2xl border-2 border-blue-200 bg-blue-50 p-5">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-blue-900">
                    <UserRoundPlus size={20} />
                    Assign Field Officer
                  </h3>

                  <select
                    value={officerId}
                    onChange={(e) => setOfficerId(e.target.value)}
                    disabled={officersLoading || saving}
                    className="mt-4 w-full rounded-xl border bg-white p-3"
                  >
                    <option value="">
                      Select a field officer
                    </option>

                    {activeOfficers.map((officer) => (
                      <option
                        key={officer.id}
                        value={officer.id}
                      >
                        {officer.fullName ||
                          officer.name ||
                          officer.email ||
                          `Officer #${officer.id}`}
                      </option>
                    ))}
                  </select>

                  <p className="mt-2 text-sm text-slate-600">
                    Active officers: {activeOfficers.length}
                  </p>

                  <button
                    onClick={() => performAction("assign")}
                    disabled={
                      saving ||
                      officersLoading ||
                      !officerId
                    }
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2
                        className="animate-spin"
                        size={18}
                      />
                    ) : (
                      <UserRoundPlus size={18} />
                    )}
                    Assign Officer
                  </button>
                </div>
              )}

              {/* ASSIGNED */}
              {selectedStatus === "ASSIGNED" && (
                <div className="mt-5 rounded-xl bg-indigo-50 p-4 text-indigo-800">
                  This complaint has been assigned. The field officer can view it in their dashboard.

                  {selected.adminResubmissionNotes && (
                    <div className="mt-3 rounded-lg bg-white p-3">
                      <p className="font-semibold">
                        Latest Admin Instructions
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-sm">
                        {selected.adminResubmissionNotes}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* COMPLETION SUBMITTED */}
              {selectedStatus === "COMPLETION_SUBMITTED" && (
                <div className="mt-5 rounded-2xl border-2 border-orange-200 bg-orange-50 p-5">
                  <h3 className="text-lg font-bold text-orange-900">
                    Officer Completion Review
                  </h3>

                  <p className="mt-2 text-sm text-slate-600">
                    Review the work submitted by the field officer.
                  </p>

                  <div className="mt-4 rounded-xl bg-white p-4">
                    <p className="font-semibold">
                      Completion Notes
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-slate-700">
                      {selected.completionNotes ||
                        "No completion notes submitted."}
                    </p>

                    <p className="mt-3 text-sm text-slate-500">
                      Submitted:{" "}
                      {formatDate(selected.completionSubmittedAt)}
                    </p>
                  </div>

                  {/* OFFICER COMPLETION PHOTO */}
                  <div className="mt-4 rounded-xl bg-white p-4">
                    <p className="flex items-center gap-2 font-semibold">
                      <ImageIcon size={18} />
                      Completion Photo
                    </p>

                    {selected.completionImagePath ? (
                      <AuthenticatedImage
                        fileName={selected.completionImagePath}
                        alt="Officer completion proof"
                        className="mt-3 max-h-80 w-full rounded-xl bg-slate-50 object-contain"
                      />
                    ) : (
                      <p className="mt-3 rounded-xl bg-slate-50 p-4 text-slate-500">
                        No completion photo submitted.
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() =>
                      performAction("approveCompletion")
                    }
                    disabled={saving}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <CheckCircle2 size={18} />
                    )}
                    Approve Completion
                  </button>

                  <div className="mt-4 rounded-xl border border-red-200 bg-white p-4">
                    <label className="font-semibold">
                      Reason for rejecting completion
                    </label>

                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={3}
                      maxLength={1000}
                      disabled={saving}
                      className="mt-2 w-full rounded-lg border p-3"
                      placeholder="Explain what work needs to be corrected..."
                    />

                    <button
                      onClick={() =>
                        performAction("rejectCompletion")
                      }
                      disabled={saving || !reason.trim()}
                      className="mt-3 flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                    >
                      <XCircle size={18} />
                      Reject Completion
                    </button>
                  </div>
                </div>
              )}

              {/* WAITING FOR CITIZEN */}
              {selectedStatus === "WAITING_FOR_CITIZEN" && (
                <div className="mt-5 rounded-xl bg-blue-50 p-4 text-blue-800">
                  <p className="font-semibold">
                    Work approved successfully.
                  </p>

                  <p className="mt-1 text-sm">
                    The citizen can now confirm whether the problem is resolved.
                  </p>

                  {selected.completionReviewReason && (
                    <p className="mt-2 text-sm">
                      {selected.completionReviewReason}
                    </p>
                  )}
                </div>
              )}

              {/* REOPENED */}
              {selectedStatus === "REOPENED" && (
                <div className="mt-5 space-y-4 rounded-2xl border-2 border-red-200 bg-red-50 p-5">
                  <div className="text-red-900">
                    <h3 className="text-lg font-bold">
                      Complaint Reopened
                    </h3>

                    <p className="mt-2 text-sm">
                      The citizen reported that the problem is not resolved.
                      Review the complaint and provide instructions to the
                      previously assigned officer.
                    </p>
                  </div>

                  <div className="rounded-xl bg-white p-4">
                    <p className="font-semibold text-slate-800">
                      Previously Assigned Officer
                    </p>

                    <p className="mt-1 text-slate-600">
                      {selected.assignedOfficerName ||
                        "No officer assigned"}
                    </p>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-800">
                      Instructions for Field Officer
                    </label>

                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      rows={5}
                      maxLength={2000}
                      disabled={saving}
                      placeholder="Explain exactly what needs to be corrected or completed..."
                      className="mt-2 w-full rounded-xl border border-red-200 bg-white p-3 outline-none focus:border-blue-500"
                    />

                    <p className="mt-1 text-right text-xs text-slate-500">
                      {adminNotes.length}/2000 characters
                    </p>
                  </div>

                  <button
                    onClick={() => performAction("resubmit")}
                    disabled={
                      saving ||
                      !adminNotes.trim() ||
                      !selected.assignedOfficerId
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <RefreshCw size={18} />
                    )}

                    Resubmit to Same Officer
                  </button>
                </div>
              )}

              {saving && (
                <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                  Saving changes...
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

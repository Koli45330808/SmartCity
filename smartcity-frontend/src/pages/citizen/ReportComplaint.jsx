import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Camera,
  MapPin,
  Send,
  UploadCloud,
  AlertCircle,
  CheckCircle2,
  X,
  Loader2,
  LocateFixed,
  Navigation,
  Sparkles,
} from "lucide-react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

import PortalLayout from "../../components/PortalLayout";
import { createComplaint } from "../../services/complaintService";
import { analyzeComplaintWithAi } from "../../services/aiService";
import { getWards } from "../../services/cityService";

const categories = [
  "Road & Potholes",
  "Garbage & Waste",
  "Streetlight",
  "Water Supply",
  "Drainage & Sewage",
  "Public Infrastructure",
  "Other",
];

function ProblemPinSelector({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function ReportComplaint() {
  const location = useLocation();
  const aiPrefill = location.state?.aiPrefill;

  const [form, setForm] = useState({
    title: aiPrefill?.title || "",
    category: aiPrefill?.category || "",
    description: aiPrefill?.description || "",
    city: "",
    ward: "",
    address: "",
    priority: aiPrefill?.priority || "Medium",
    department: aiPrefill?.department || "",
  });

  const [wards, setWards] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");

  const [citizenLatitude, setCitizenLatitude] = useState(null);
  const [citizenLongitude, setCitizenLongitude] = useState(null);
  const [problemLatitude, setProblemLatitude] = useState(null);
  const [problemLongitude, setProblemLongitude] = useState(null);

  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState("");

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [savedComplaint, setSavedComplaint] = useState(null);

  useEffect(() => {
    getWards()
      .then((list) => {
        if (Array.isArray(list)) {
          setWards(list.filter((w) => w.active));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  // Automatically run AI analysis if prefill came with only a description
  useEffect(() => {
    if (aiPrefill?.description && !aiPrefill?.category) {
      handleAiAnalyze(aiPrefill.title, aiPrefill.description, "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function update(name, value) {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleAiAnalyze(
    titleVal = form.title,
    descVal = form.description,
    catVal = form.category
  ) {
    if (!String(descVal || "").trim() && !String(titleVal || "").trim()) {
      setError("Please enter a title or description first for AI analysis.");
      return;
    }
    setError("");
    setAiLoading(true);
    try {
      const res = await analyzeComplaintWithAi({
        title: titleVal,
        description: descVal,
        category: catVal || null,
      });
      setAiResult(res);
      setForm((prev) => ({
        ...prev,
        title: prev.title.trim() ? prev.title : res.suggestedTitle,
        category: res.category || prev.category,
        department: res.department || prev.department,
        priority:
          res.priority === "HIGH"
            ? "High"
            : res.priority === "LOW"
            ? "Low"
            : "Medium",
      }));
    } catch {
      setError("AI triage is currently unavailable. You can fill fields manually.");
    } finally {
      setAiLoading(false);
    }
  }

  function getCurrentLocation() {
    setError("");
    setGpsMessage("");

    if (!navigator.geolocation) {
      setGpsMessage("Your browser does not support GPS location.");
      return;
    }

    setGpsLoading(true);
    setCitizenLatitude(null);
    setCitizenLongitude(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setCitizenLatitude(lat);
        setCitizenLongitude(lng);
        setProblemLatitude((prev) => (prev === null ? lat : prev));
        setProblemLongitude((prev) => (prev === null ? lng : prev));
        setGpsMessage("Your current location has been detected successfully.");
        setGpsLoading(false);
      },
      (err) => {
        let message = "Unable to detect your current location.";
        if (err.code === 1) {
          message =
            "Location permission denied. Please allow location access in your browser and try again.";
        } else if (err.code === 2) {
          message =
            "Your current location is unavailable. Please enable GPS and try again.";
        } else if (err.code === 3) {
          message = "Location request timed out. Please try again.";
        }
        setGpsMessage(message);
        setGpsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhoto(null);
      setError("Please select a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhoto(null);
      setError("Photo must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setPhoto(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    setError("");

    if (citizenLatitude === null || citizenLongitude === null) {
      setError(
        "Your current location has not been detected. Please allow GPS permission and click Refresh Location."
      );
      return;
    }

    const locationStr = [
      form.address.trim(),
      form.ward.trim(),
      form.city.trim(),
    ]
      .filter(Boolean)
      .join(", ");

    if (locationStr.length > 255) {
      setError("Location is too long. Please use a shorter address.");
      return;
    }

    setLoading(true);

    try {
      const complaintData = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        location: locationStr,
        priority: form.priority.toUpperCase(),
        ward: form.ward.trim() || null,
        department: form.department.trim() || null,
        citizenLatitude,
        citizenLongitude,
        problemLatitude: problemLatitude ?? citizenLatitude,
        problemLongitude: problemLongitude ?? citizenLongitude,
      };

      const result = await createComplaint(complaintData, photo);
      setSavedComplaint(result);
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (status === 403) {
        setError("You do not have permission to submit complaints.");
      } else if (status === 400) {
        setError(
          err.response?.data?.message ||
            "Please check the complaint details and try again."
        );
      } else if (err.code === "ERR_NETWORK") {
        setError("Cannot connect to Spring Boot. Check the backend and CORS.");
      } else {
        setError(
          err.response?.data?.message ||
            "Complaint submission failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  if (savedComplaint) {
    return (
      <PortalLayout role="CITIZEN" title="Complaint Submitted">
        <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-lg">
          <CheckCircle2 size={60} className="mx-auto text-emerald-600" />
          <h2 className="mt-5 text-3xl font-bold">Complaint Submitted!</h2>
          <p className="mt-3 text-sm text-slate-600">
            Saved in SmartCity AI and routed to{" "}
            <strong>{savedComplaint.department || "Municipal Services"}</strong>.
          </p>

          <div className="mt-6 rounded-2xl bg-blue-50 p-5 text-sm">
            <p className="text-slate-600">Complaint ID</p>
            <p className="mt-1 text-2xl font-extrabold text-blue-700">
              #{savedComplaint.id}
            </p>
            <p className="mt-2 font-semibold">{savedComplaint.title}</p>
            <p className="mt-1 text-xs font-semibold text-amber-700">
              Status: {savedComplaint.status} · Priority: {savedComplaint.priority}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={`/citizen/complaints/${savedComplaint.id}`}
              className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white"
            >
              Track This Complaint
            </Link>
            <Link
              to="/citizen"
              className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </PortalLayout>
    );
  }

  return (
    <PortalLayout
      role="CITIZEN"
      title="Report a Civic Issue"
      subtitle="Submit a problem with live GPS pin & AI smart triage"
    >
      <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
        {/* COMPLAINT DETAILS */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Complaint Details</h2>
              <p className="mt-1 text-xs text-slate-500">
                Describe the problem and click AI Auto-Triage to auto-select category & priority.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleAiAnalyze()}
              disabled={aiLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
            >
              {aiLoading ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Sparkles size={15} />
              )}
              AI Auto-Classify & Triage
            </button>
          </div>

          {aiResult && (
            <div className="mt-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs text-indigo-950">
              <p className="font-bold">
                AI Assessment: {aiResult.category} → {aiResult.department} ({aiResult.priority} Priority · {aiResult.slaHours}h SLA)
              </p>
              <p className="mt-1 text-indigo-800">{aiResult.reason}</p>
            </div>
          )}

          <div className="mt-6 space-y-5">
            <div>
              <label className="text-sm font-semibold">Description *</label>
              <textarea
                required
                minLength={15}
                maxLength={2000}
                rows={4}
                className={inputClass}
                placeholder="Describe the problem clearly (e.g., Open manhole or deep pothole near main market gate)..."
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold">Complaint Title *</label>
              <input
                required
                maxLength={120}
                className={inputClass}
                placeholder="e.g. Large pothole near main market"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="text-sm font-semibold">Category *</label>
                <select
                  required
                  className={inputClass}
                  value={form.category}
                  onChange={(e) => update("category", e.target.value)}
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold">Urgency / Priority</label>
                <select
                  className={inputClass}
                  value={form.priority}
                  onChange={(e) => update("priority", e.target.value)}
                >
                  <option value="Low">Low (72h SLA)</option>
                  <option value="Medium">Medium (48h SLA)</option>
                  <option value="High">High — Safety Hazard (12h SLA)</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* ADDRESS DETAILS */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex items-center gap-2.5">
            <MapPin className="text-blue-700" size={20} />
            <h2 className="text-xl font-bold">Issue Address</h2>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <label className="text-sm font-semibold">City *</label>
              <input
                required
                className={inputClass}
                placeholder="Enter city"
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold">Ward / Area</label>
              {wards.length > 0 ? (
                <select
                  className={inputClass}
                  value={form.ward}
                  onChange={(e) => update("ward", e.target.value)}
                >
                  <option value="">Select or leave blank</option>
                  {wards.map((w) => (
                    <option key={w.id} value={`${w.name} (${w.area})`}>
                      {w.name} — {w.area}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className={inputClass}
                  placeholder="e.g. Ward 5"
                  value={form.ward}
                  onChange={(e) => update("ward", e.target.value)}
                />
              )}
            </div>
          </div>

          <div className="mt-5">
            <label className="text-sm font-semibold">Street Address / Landmark *</label>
            <textarea
              required
              rows={2}
              className={inputClass}
              placeholder="Enter street, landmark and nearby area"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
            />
          </div>
        </section>

        {/* GPS & INTERACTIVE PIN MAP */}
        <section className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 shadow-sm md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Navigation className="text-blue-700" size={20} />
              <h2 className="text-xl font-bold">GPS & Problem Pin</h2>
            </div>
            <button
              type="button"
              onClick={getCurrentLocation}
              disabled={gpsLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {gpsLoading ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <LocateFixed size={15} />
              )}
              {gpsLoading ? "Detecting..." : "Refresh GPS"}
            </button>
          </div>

          <p className="mt-2 text-xs text-slate-600">
            Your current GPS (blue) is captured automatically. Click anywhere on the map to adjust the exact problem pin (red) if needed.
          </p>

          {gpsMessage && !gpsLoading && (
            <p
              className={`mt-3 text-xs font-semibold ${
                citizenLatitude !== null ? "text-emerald-700" : "text-red-700"
              }`}
            >
              {gpsMessage}
            </p>
          )}

          {citizenLatitude !== null && citizenLongitude !== null && (
            <div className="mt-4 space-y-3">
              <div className="overflow-hidden rounded-2xl border border-blue-200 bg-white">
                <MapContainer
                  center={[
                    problemLatitude ?? citizenLatitude,
                    problemLongitude ?? citizenLongitude,
                  ]}
                  zoom={16}
                  scrollWheelZoom
                  style={{ height: "280px", width: "100%", zIndex: 0 }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <ProblemPinSelector
                    onPick={(lat, lng) => {
                      setProblemLatitude(lat);
                      setProblemLongitude(lng);
                    }}
                  />
                  <CircleMarker
                    center={[citizenLatitude, citizenLongitude]}
                    radius={9}
                    pathOptions={{
                      color: "#1d4ed8",
                      fillColor: "#3b82f6",
                      fillOpacity: 0.9,
                      weight: 3,
                    }}
                  >
                    <Popup>Your GPS Location</Popup>
                  </CircleMarker>
                  {problemLatitude !== null && problemLongitude !== null && (
                    <CircleMarker
                      center={[problemLatitude, problemLongitude]}
                      radius={9}
                      pathOptions={{
                        color: "#b91c1c",
                        fillColor: "#ef4444",
                        fillOpacity: 0.9,
                        weight: 3,
                      }}
                    >
                      <Popup>Selected Problem Location</Popup>
                    </CircleMarker>
                  )}
                </MapContainer>
              </div>
              <div className="grid gap-3 text-xs sm:grid-cols-2">
                <div className="rounded-xl bg-white p-3 text-slate-700">
                  <strong className="text-blue-700">Your GPS:</strong>{" "}
                  {citizenLatitude.toFixed(6)}, {citizenLongitude.toFixed(6)}
                </div>
                <div className="rounded-xl bg-white p-3 text-slate-700">
                  <strong className="text-red-700">Problem Pin:</strong>{" "}
                  {(problemLatitude ?? citizenLatitude).toFixed(6)},{" "}
                  {(problemLongitude ?? citizenLongitude).toFixed(6)}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* PHOTO */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex items-center gap-2.5">
            <Camera className="text-blue-700" size={20} />
            <h2 className="text-xl font-bold">Upload Complaint Photo</h2>
          </div>

          <label className="mt-4 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/70 p-8 text-center transition hover:bg-blue-100/70">
            <UploadCloud size={32} className="text-blue-700" />
            <span className="mt-2 text-sm font-semibold text-blue-700">
              Click to select JPG, PNG, or WebP (max 5 MB)
            </span>
            <span className="mt-1 text-xs text-slate-500">
              {photo ? photo.name : "No photo selected"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhoto}
              className="hidden"
            />
          </label>

          {preview && (
            <div className="relative mt-4 w-fit">
              <img
                src={preview}
                alt="Complaint preview"
                className="max-h-60 rounded-xl border object-contain"
              />
              <button
                type="button"
                onClick={() => setPhoto(null)}
                aria-label="Remove photo"
                className="absolute right-2 top-2 rounded-full bg-white p-1.5 shadow"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle className="mr-2 inline" size={17} />
            {error}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <Link
            to="/citizen"
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading || gpsLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-7 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send size={17} />
                Submit Complaint
              </>
            )}
          </button>
        </div>
      </form>
    </PortalLayout>
  );
}

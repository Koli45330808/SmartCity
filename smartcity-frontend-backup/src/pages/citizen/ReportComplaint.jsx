
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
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
} from "lucide-react";

import { createComplaint } from "../../services/complaintService";

const categories = [
  "Road & Potholes",
  "Garbage & Waste",
  "Streetlight",
  "Water Supply",
  "Drainage & Sewage",
  "Public Infrastructure",
  "Other",
];

export default function ReportComplaint() {
  const [form, setForm] = useState({
    title: "",
    category: "",
    description: "",
    city: "",
    ward: "",
    address: "",
    priority: "Medium",
  });

  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");

  // One automatically detected GPS location
  const [citizenLatitude, setCitizenLatitude] = useState(null);
  const [citizenLongitude, setCitizenLongitude] = useState(null);

  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [savedComplaint, setSavedComplaint] = useState(null);

  // Photo preview
  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(photo);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [photo]);

  // Automatically detect GPS when the page opens
  useEffect(() => {
    getCurrentLocation();
  }, []);

  function update(name, value) {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Automatically capture current GPS location
  function getCurrentLocation() {
    setError("");
    setGpsMessage("");

    if (!navigator.geolocation) {
      setGpsMessage(
        "Your browser does not support GPS location."
      );
      return;
    }

    setGpsLoading(true);
    setCitizenLatitude(null);
    setCitizenLongitude(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setCitizenLatitude(latitude);
        setCitizenLongitude(longitude);

        setGpsMessage(
          "Your current location has been detected successfully."
        );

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
          message =
            "Location request timed out. Please try again.";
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

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(
        file.type
      )
    ) {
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

    // GPS location is compulsory
    if (
      citizenLatitude === null ||
      citizenLongitude === null
    ) {
      setError(
        "Your current location has not been detected. Please allow GPS permission and click Refresh Location."
      );
      return;
    }

    const location = [
      form.address.trim(),
      form.ward.trim(),
      form.city.trim(),
    ]
      .filter(Boolean)
      .join(", ");

    if (location.length > 255) {
      setError(
        "Location is too long. Please use a shorter address."
      );
      return;
    }

    setLoading(true);

    try {
      const complaintData = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        location,

        // Citizen's current GPS location
        citizenLatitude,
        citizenLongitude,

        // Same automatic GPS coordinates for problem location
        problemLatitude: citizenLatitude,
        problemLongitude: citizenLongitude,
      };

      const result = await createComplaint(
        complaintData,
        photo
      );

      setSavedComplaint(result);
    } catch (err) {
      const status = err.response?.status;

      if (status === 401) {
        setError(
          "Your session has expired. Please log in again."
        );
      } else if (status === 403) {
        setError(
          "You do not have permission to submit complaints."
        );
      } else if (status === 400) {
        setError(
          err.response?.data?.message ||
            "Please check the complaint details and try again."
        );
      } else if (err.code === "ERR_NETWORK") {
        setError(
          "Cannot connect to Spring Boot. Check the backend and CORS."
        );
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
    "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  // Success screen
  if (savedComplaint) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-lg rounded-3xl bg-white p-10 text-center shadow-lg">
          <CheckCircle2
            size={64}
            className="mx-auto text-emerald-600"
          />

          <h1 className="mt-5 text-3xl font-bold">
            Complaint Submitted!
          </h1>

          <p className="mt-4 text-slate-600">
            Your complaint has been successfully saved in
            SmartCity AI.
          </p>

          <div className="mt-6 rounded-xl bg-blue-50 p-5">
            <p className="text-sm text-slate-600">
              Complaint ID
            </p>

            <p className="mt-1 text-2xl font-bold text-blue-700">
              #{savedComplaint.id}
            </p>

            <p className="mt-3 font-semibold">
              {savedComplaint.title}
            </p>

            <p className="mt-2 text-sm text-amber-700">
              Status: {savedComplaint.status}
            </p>

            {savedComplaint.originalImagePath && (
              <p className="mt-2 text-sm text-emerald-700">
                Complaint photo uploaded successfully.
              </p>
            )}

            <p className="mt-3 text-sm text-emerald-700">
              <CheckCircle2 size={16} className="mr-1 inline" />
              GPS location saved successfully.
            </p>

            <p className="mt-2 text-xs text-slate-600">
              Latitude: {citizenLatitude.toFixed(6)}
            </p>

            <p className="text-xs text-slate-600">
              Longitude: {citizenLongitude.toFixed(6)}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/citizen/complaints"
              className="rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white"
            >
              View My Complaints
            </Link>

            <Link
              to="/citizen"
              className="rounded-xl border border-slate-300 px-6 py-3 font-semibold"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 md:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/citizen"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Report a Civic Issue
          </h1>

          <p className="mt-2 text-slate-500">
            Help improve your city by reporting a civic problem.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7">
          {/* COMPLAINT DETAILS */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-xl font-bold">
              Complaint Details
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Tell us about the problem.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <label className="font-semibold">
                  Complaint Title *
                </label>

                <input
                  required
                  maxLength={120}
                  className={inputClass}
                  placeholder="e.g. Large pothole near main market"
                  value={form.title}
                  onChange={(e) =>
                    update("title", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="font-semibold">
                  Category *
                </label>

                <select
                  required
                  className={inputClass}
                  value={form.category}
                  onChange={(e) =>
                    update("category", e.target.value)
                  }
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
                <label className="font-semibold">
                  Description *
                </label>

                <textarea
                  required
                  minLength={15}
                  maxLength={2000}
                  rows={5}
                  className={inputClass}
                  placeholder="Describe the problem and how it affects the area..."
                  value={form.description}
                  onChange={(e) =>
                    update("description", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="font-semibold">
                  Reported Urgency
                </label>

                <select
                  className={inputClass}
                  value={form.priority}
                  onChange={(e) =>
                    update("priority", e.target.value)
                  }
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>

                <p className="mt-2 text-xs text-slate-500">
                  Urgency is not yet saved by the current backend.
                  Final priority will be reviewed by municipal staff.
                </p>
              </div>
            </div>
          </section>

          {/* ADDRESS DETAILS */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <div className="flex items-center gap-3">
              <MapPin className="text-blue-700" />

              <h2 className="text-xl font-bold">
                Issue Address
              </h2>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div>
                <label className="font-semibold">
                  City *
                </label>

                <input
                  required
                  className={inputClass}
                  placeholder="Enter city"
                  value={form.city}
                  onChange={(e) =>
                    update("city", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="font-semibold">
                  Ward / Area
                </label>

                <input
                  className={inputClass}
                  placeholder="e.g. Ward 5"
                  value={form.ward}
                  onChange={(e) =>
                    update("ward", e.target.value)
                  }
                />
              </div>
            </div>

            <div className="mt-5">
              <label className="font-semibold">
                Street Address / Landmark *
              </label>

              <textarea
                required
                rows={3}
                className={inputClass}
                placeholder="Enter street, landmark and nearby area"
                value={form.address}
                onChange={(e) =>
                  update("address", e.target.value)
                }
              />
            </div>
          </section>

          {/* AUTOMATIC GPS LOCATION */}
          <section className="rounded-2xl border border-blue-200 bg-blue-50 p-6 shadow-sm md:p-8">
            <div className="flex items-center gap-3">
              <Navigation className="text-blue-700" />

              <h2 className="text-xl font-bold">
                Automatic GPS Location
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-600">
              We automatically detect your current location when
              this page opens. The same GPS coordinates will be
              saved as the citizen location and problem location.
            </p>

            {gpsLoading && (
              <div className="mt-5 flex items-center gap-3 rounded-xl bg-white p-4">
                <Loader2
                  size={22}
                  className="animate-spin text-blue-700"
                />

                <p className="text-sm font-medium text-blue-700">
                  Detecting your current location...
                </p>
              </div>
            )}

            {gpsMessage && !gpsLoading && (
              <p
                role="status"
                className={`mt-4 text-sm ${
                  citizenLatitude !== null
                    ? "text-emerald-700"
                    : "text-red-700"
                }`}
              >
                {gpsMessage}
              </p>
            )}

            {citizenLatitude !== null &&
              citizenLongitude !== null && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-white p-4">
                  <p className="font-semibold text-emerald-700">
                    <CheckCircle2
                      size={18}
                      className="mr-1 inline"
                    />
                    GPS Location Detected
                  </p>

                  <p className="mt-3 text-sm text-slate-700">
                    Latitude: {citizenLatitude.toFixed(6)}
                  </p>

                  <p className="mt-1 text-sm text-slate-700">
                    Longitude: {citizenLongitude.toFixed(6)}
                  </p>
                </div>
              )}

            <button
              type="button"
              onClick={getCurrentLocation}
              disabled={gpsLoading}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {gpsLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Detecting...
                </>
              ) : (
                <>
                  <LocateFixed size={18} />
                  Refresh My Location
                </>
              )}
            </button>

            <p className="mt-3 text-xs text-slate-500">
              Location permission is required. GPS works on localhost
              or a secure HTTPS website.
            </p>
          </section>

          {/* COMPLAINT PHOTO */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <div className="flex items-center gap-3">
              <Camera className="text-blue-700" />

              <h2 className="text-xl font-bold">
                Upload Complaint Photo
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Upload an optional complaint photo (JPG, PNG or WebP,
              maximum 5 MB). The photo will be saved with your complaint.
            </p>

            <label className="mt-6 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50 p-10 text-center hover:bg-blue-100">
              <UploadCloud
                size={36}
                className="text-blue-700"
              />

              <span className="mt-3 font-semibold text-blue-700">
                Click to select a photo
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
              <div className="relative mt-5 w-fit">
                <img
                  src={preview}
                  alt="Complaint preview"
                  className="max-h-64 rounded-xl border object-contain"
                />

                <button
                  type="button"
                  onClick={() => setPhoto(null)}
                  aria-label="Remove photo"
                  className="absolute right-2 top-2 rounded-full bg-white p-2 shadow"
                >
                  <X size={18} />
                </button>
              </div>
            )}
          </section>

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle className="mr-2 inline" size={18} />
              {error}
            </div>
          )}

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap justify-end gap-4">
            <Link
              to="/citizen"
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading || gpsLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-7 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                  Submitting...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Submit Complaint
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


import { useState } from "react";

import {
  Megaphone,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Droplets,
  Trash2,
  Zap,
  Construction,
  Info,
  RotateCcw,
  Users,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import { sendCityAnnouncement } from "../../services/adminAnnouncementService";

// ========================================
// ANNOUNCEMENT CATEGORIES
// ========================================

const categories = [
  {
    value: "WATER_SUPPLY",
    label: "Water Supply",
    description: "Water supply updates and interruptions",
    icon: Droplets,
    color: "bg-blue-100 text-blue-700",
  },
  {
    value: "GARBAGE_COLLECTION",
    label: "Garbage Collection",
    description: "Waste collection and cleaning updates",
    icon: Trash2,
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    value: "ELECTRICITY",
    label: "Electricity",
    description: "Power cuts and electricity maintenance",
    icon: Zap,
    color: "bg-amber-100 text-amber-700",
  },
  {
    value: "ROAD_MAINTENANCE",
    label: "Road Maintenance",
    description: "Road repairs and traffic-related updates",
    icon: Construction,
    color: "bg-orange-100 text-orange-700",
  },
  {
    value: "GENERAL",
    label: "General Announcement",
    description: "Other important city announcements",
    icon: Info,
    color: "bg-violet-100 text-violet-700",
  },
];

// ========================================
// ERROR MESSAGE
// ========================================

function getErrorMessage(error) {
  const status = error.response?.status;
  const data = error.response?.data;

  const serverMessage =
    typeof data === "string"
      ? data
      : data?.message || data?.detail;

  if (status === 401) {
    return "Session expired. Please log in again.";
  }

  if (status === 403) {
    return "Access denied. Please log in as Municipal Admin.";
  }

  if (status === 404) {
    return "Announcement API endpoint not found.";
  }

  if (status === 400) {
    return (
      serverMessage ||
      "Invalid announcement details. Please check your input."
    );
  }

  if (status === 500) {
    return "Server error. Please try again later.";
  }

  if (error.code === "ERR_NETWORK") {
    return "Cannot connect to backend. Check whether Spring Boot is running.";
  }

  return (
    serverMessage ||
    error.message ||
    "Something went wrong. Please try again."
  );
}

// ========================================
// ANNOUNCEMENTS PAGE
// ========================================

export default function Announcements() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("GENERAL");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [totalCitizens, setTotalCitizens] = useState(null);

  // ======================================
  // RESET FORM
  // ======================================

  function resetForm() {
    setTitle("");
    setMessage("");
    setCategory("GENERAL");
    setError("");
    setSuccess("");
    setTotalCitizens(null);
  }

  // ======================================
  // SEND ANNOUNCEMENT
  // ======================================

  async function handleSendAnnouncement(event) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setTotalCitizens(null);

    const cleanTitle = title.trim();
    const cleanMessage = message.trim();

    if (!cleanTitle) {
      setError("Please enter an announcement title.");
      return;
    }

    if (!cleanMessage) {
      setError("Please enter the announcement message.");
      return;
    }

    if (cleanTitle.length > 150) {
      setError("Title cannot exceed 150 characters.");
      return;
    }

    if (cleanMessage.length > 1000) {
      setError("Message cannot exceed 1000 characters.");
      return;
    }

    const validCategory = categories.some(
      (item) => item.value === category
    );

    if (!validCategory) {
      setError("Please select a valid announcement category.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to send this announcement to all active citizens?"
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);

    try {
      // Send three arguments to the service
      const response = await sendCityAnnouncement(
        cleanTitle,
        cleanMessage,
        category
      );

      const notified =
        typeof response === "number"
          ? response
          : response?.totalCitizensNotified ??
            response?.recipientCount ??
            response?.count ??
            null;

      setTotalCitizens(notified);

      setSuccess(
        response?.message ||
        "Announcement sent successfully."
      );

      // Clear inputs after successful sending
      setTitle("");
      setMessage("");
      setCategory("GENERAL");

    } catch (err) {
      console.error("Announcement sending error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  // ======================================
  // SELECTED CATEGORY
  // ======================================

  const selectedCategory =
    categories.find((item) => item.value === category) ||
    categories.find((item) => item.value === "GENERAL");

  const SelectedIcon = selectedCategory.icon;

  // ======================================
  // UI
  // ======================================

  return (
    <PortalLayout
      role="MUNICIPAL_ADMIN"
      title="City Announcements"
      subtitle="Send important city updates to all active citizens"
    >
      <div className="space-y-6 pb-8">

        {/* PAGE INTRODUCTION */}

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 p-6 text-white shadow-lg md:p-8">

          <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-white/10" />

          <div className="pointer-events-none absolute -bottom-24 right-40 h-52 w-52 rounded-full bg-white/10" />

          <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                <Megaphone size={27} />
              </div>

              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-indigo-200">
                Municipal Communication
              </p>

              <h2 className="text-2xl font-extrabold md:text-3xl">
                Keep Your Citizens Informed
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 md:text-base">
                Share important information about water supply,
                garbage collection, electricity, road maintenance,
                and other city services.
              </p>
            </div>

            <div className="rounded-xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm md:min-w-52">

              <Megaphone size={25} />

              <p className="mt-3 text-sm text-indigo-100">
                Announcement Delivery
              </p>

              <p className="mt-1 text-xl font-bold">
                All Active Citizens
              </p>

            </div>

          </div>
        </div>

        {/* SUCCESS MESSAGE */}

        {success && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">

            <div className="flex items-start gap-3">

              <CheckCircle2
                size={24}
                className="shrink-0 text-emerald-600"
              />

              <div className="flex-1">

                <h3 className="font-bold text-emerald-800">
                  Announcement Sent Successfully!
                </h3>

                <p className="mt-1 text-sm text-emerald-700">
                  {success}
                </p>

                {totalCitizens !== null && (
                  <p className="mt-3 font-bold text-emerald-800">
                    {totalCitizens} active citizens notified.
                  </p>
                )}

              </div>
            </div>
          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">

            <AlertCircle
              size={21}
              className="mt-0.5 shrink-0"
            />

            <p className="text-sm font-medium">
              {error}
            </p>

          </div>
        )}

        {/* MAIN FORM */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5 md:p-6">

            <h2 className="flex items-center gap-3 text-xl font-bold text-slate-900">

              <div className="rounded-xl bg-violet-100 p-2 text-violet-700">
                <Megaphone size={21} />
              </div>

              Create New Announcement

            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Enter the details below to notify all active citizens.
            </p>

          </div>

          <form
            onSubmit={handleSendAnnouncement}
            className="space-y-6 p-5 md:p-7"
          >

            {/* CATEGORY SELECTION */}

            <div>

              <label className="mb-3 block text-sm font-bold text-slate-800">
                Announcement Category
              </label>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                {categories.map((item) => {
                  const Icon = item.icon;
                  const selected = category === item.value;

                  return (
                    <button
                      key={item.value}
                      type="button"
                      disabled={loading}
                      aria-pressed={selected}
                      onClick={() => {
                        setCategory(item.value);
                        setError("");
                      }}
                      className={`flex items-start gap-3 rounded-xl border-2 p-4 text-left transition ${
                        selected
                          ? "border-violet-600 bg-violet-50 shadow-sm"
                          : "border-slate-200 bg-white hover:border-violet-300 hover:bg-slate-50"
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                    >

                      <div className={`rounded-lg p-2 ${item.color}`}>
                        <Icon size={20} />
                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="text-sm font-bold text-slate-900">
                          {item.label}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {item.description}
                        </p>

                      </div>

                      {selected && (
                        <CheckCircle2
                          size={18}
                          className="shrink-0 text-violet-700"
                        />
                      )}

                    </button>
                  );
                })}

              </div>
            </div>

            {/* TITLE */}

            <div>

              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="announcement-title"
                  className="block text-sm font-bold text-slate-800"
                >
                  Announcement Title
                </label>

                <span className="text-xs text-slate-400">
                  {title.length}/150 characters
                </span>
              </div>

              <input
                id="announcement-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={150}
                disabled={loading}
                required
                placeholder="Example: Water Supply Delayed Today"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-100"
              />

            </div>

            {/* MESSAGE */}

            <div>

              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="announcement-message"
                  className="block text-sm font-bold text-slate-800"
                >
                  Announcement Message
                </label>

                <span className="text-xs text-slate-400">
                  {message.length}/1000 characters
                </span>
              </div>

              <textarea
                id="announcement-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={6}
                maxLength={1000}
                disabled={loading}
                required
                placeholder="Write the complete announcement here. Example: Due to maintenance work, water supply in your area will be delayed today. We apologize for the inconvenience."
                className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm leading-6 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-100"
              />

              <p className="mt-2 text-xs text-slate-400">
                Keep your announcement clear and mention the affected area and expected timing.
              </p>

            </div>

            {/* RECIPIENT INFORMATION */}

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">

              <div className="flex items-start gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                  <Users size={20} />
                </div>

                <div>

                  <p className="text-sm font-bold text-blue-900">
                    Announcement Recipients
                  </p>

                  <p className="mt-1 text-sm leading-6 text-blue-800">
                    This announcement will be delivered to all
                    active citizens registered in SmartCity.
                  </p>

                </div>

              </div>

            </div>

            {/* LIVE PREVIEW */}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">

              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Announcement Preview
                </p>

                <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                  Live Preview
                </span>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">

                <div className="flex items-center gap-3">

                  <div className={`rounded-lg p-2 ${selectedCategory.color}`}>
                    <SelectedIcon size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      SmartCity
                    </p>

                    <p className="text-xs text-slate-400">
                      {selectedCategory.label}
                    </p>
                  </div>

                  <span className="ml-auto h-2.5 w-2.5 rounded-full bg-blue-500" />

                </div>

                <h3 className="mt-4 break-words font-bold text-slate-900">
                  {title.trim() || "Your announcement title"}
                </h3>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                  {message.trim() ||
                    "Your announcement message will appear here."}
                </p>

                <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
                  SmartCity Municipal Administration
                </div>

              </div>
            </div>

            {/* ACTION BUTTONS */}

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={resetForm}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >

                <RotateCcw size={17} />

                Clear Form

              </button>

              <button
                type="submit"
                disabled={
                  loading ||
                  !title.trim() ||
                  !message.trim()
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-700/20 transition hover:-translate-y-0.5 hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >

                {loading ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />

                    Sending Announcement...
                  </>
                ) : (
                  <>
                    <Send size={18} />

                    Send to All Citizens
                  </>
                )}

              </button>

            </div>

          </form>
        </div>

      </div>
    </PortalLayout>
  );
}

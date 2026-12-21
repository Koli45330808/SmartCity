import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCheck,
  ClipboardCheck,
  UserCheck,
  CheckCircle2,
  Info,
  Inbox,
  RefreshCw,
  Loader2,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../services/notificationService";

function getIcon(type) {
  const t = String(type || "").toUpperCase();
  if (t.includes("VERIFIED")) return ClipboardCheck;
  if (t.includes("ASSIGNED") || t.includes("RESUBMITTED")) return UserCheck;
  if (t.includes("CLOSED") || t.includes("RESOLUTION")) return CheckCircle2;
  return Info;
}

function formatTime(val) {
  if (!val) return "";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-IN");
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadNotifications() {
    setLoading(true);
    setError("");
    try {
      const data = await getMyNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const visible = notifications.filter(
    (n) => filter === "All" || (filter === "Unread" && !n.read)
  );

  async function handleMarkRead(id) {
    try {
      await markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch {
      // ignore
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // ignore
    }
  }

  return (
    <PortalLayout
      role="CITIZEN"
      title="Notifications"
      subtitle={`You have ${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}`}
      headerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadNotifications}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            <CheckCheck size={15} />
            Mark All Read
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex gap-2">
          {["All", "Unread"].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${
                filter === item
                  ? "bg-blue-700 text-white"
                  : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 py-12 text-blue-700">
            <Loader2 size={22} className="animate-spin" />
            Loading notifications...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-4">
            {visible.map((notification) => {
              const Icon = getIcon(notification.type);

              return (
                <div
                  key={notification.id}
                  className={`rounded-2xl border p-5 shadow-sm transition ${
                    notification.read
                      ? "border-slate-200 bg-white"
                      : "border-blue-200 bg-blue-50/70"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-white p-3 text-blue-700 shadow-xs">
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-slate-900">
                          {notification.title}
                        </h2>
                        <span className="text-xs text-slate-500">
                          {formatTime(notification.createdAt)}
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm leading-6 text-slate-600">
                        {notification.message}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-4">
                        {notification.complaintId && (
                          <Link
                            to={`/citizen/complaints/${notification.complaintId}`}
                            className="text-xs font-bold text-blue-700 hover:underline"
                          >
                            View Complaint #{notification.complaintId}
                          </Link>
                        )}

                        {!notification.read && (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(notification.id)}
                            className="text-xs font-semibold text-slate-600 hover:text-blue-700"
                          >
                            Mark as Read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {visible.length === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <Inbox size={38} className="mx-auto text-slate-400" />
                <h2 className="mt-3 text-lg font-bold">No notifications</h2>
                <p className="mt-1 text-sm text-slate-500">
                  You are all caught up!
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

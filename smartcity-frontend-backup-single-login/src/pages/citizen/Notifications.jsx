import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, Bell, CheckCheck,
  ClipboardCheck, UserCheck, CheckCircle2,
  Info, Inbox
} from "lucide-react";

const initialNotifications = [
  {
    id: 1,
    title: "Complaint Verified",
    message: "Your road complaint SC-1001 has been verified by the municipal team.",
    time: "22 Oct 2026",
    type: "verified",
    read: false,
    complaintId: "SC-1001"
  },
  {
    id: 2,
    title: "Officer Assigned",
    message: "A field officer has been assigned to complaint SC-1001.",
    time: "21 Oct 2026",
    type: "assigned",
    read: false,
    complaintId: "SC-1001"
  },
  {
    id: 3,
    title: "Complaint Resolved",
    message: "Your garbage collection complaint SC-1003 has been resolved.",
    time: "21 Oct 2026",
    type: "resolved",
    read: true,
    complaintId: "SC-1003"
  },
  {
    id: 4,
    title: "Welcome to SmartCity AI",
    message: "You can report civic issues and track their progress here.",
    time: "18 Oct 2026",
    type: "info",
    read: true,
    complaintId: null
  }
];

const icons = {
  verified: ClipboardCheck,
  assigned: UserCheck,
  resolved: CheckCircle2,
  info: Info
};

export default function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState("All");

  const unreadCount = notifications.filter(n => !n.read).length;

  const visible = notifications.filter(n =>
    filter === "All" || (filter === "Unread" && !n.read)
  );

  function markRead(id) {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }

  function markAllRead() {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }

  return (
    <div className="min-h-screen bg-slate-50 p-5 text-slate-900 md:p-10">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/citizen"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-3 text-3xl font-bold">
              <Bell size={30} className="text-blue-700" />
              Notifications
            </h1>
            <p className="mt-2 text-slate-500">
              You have {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}.
            </p>
          </div>

          <button
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            <CheckCheck size={19} /> Mark All as Read
          </button>
        </div>

        <div className="mt-8 flex gap-3">
          {["All", "Unread"].map(item => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-xl px-5 py-2 text-sm font-semibold ${
                filter === item
                  ? "bg-blue-700 text-white"
                  : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {visible.map(notification => {
            const Icon = icons[notification.type] || Info;

            return (
              <div
                key={notification.id}
                className={`rounded-2xl border p-6 shadow-sm ${
                  notification.read
                    ? "border-slate-200 bg-white"
                    : "border-blue-200 bg-blue-50"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-white p-3 text-blue-700">
                    <Icon size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-bold">{notification.title}</h2>
                      <span className="text-xs text-slate-500">{notification.time}</span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {notification.message}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-4">
                      {notification.complaintId && (
                        <Link
                          to={`/citizen/complaints/${notification.complaintId}`}
                          className="text-sm font-semibold text-blue-700"
                        >
                          View Complaint
                        </Link>
                      )}

                      {!notification.read && (
                        <button
                          onClick={() => markRead(notification.id)}
                          className="text-sm font-semibold text-slate-600 hover:text-blue-700"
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
              <Inbox size={42} className="mx-auto text-slate-400" />
              <h2 className="mt-4 text-xl font-bold">No notifications</h2>
              <p className="mt-2 text-slate-500">
                You are all caught up!
              </p>
            </div>
          )}
        </div>

        <p className="mt-7 text-center text-xs text-slate-400">
          Demo notifications. Changes are not saved after page refresh.
        </p>
      </div>
    </div>
  );
}
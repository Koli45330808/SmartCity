const STATUS_META = {
  PENDING: {
    label: "Pending Review",
    badge: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    dot: "bg-amber-500",
  },
  VERIFIED: {
    label: "Verified",
    badge: "bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200",
    dot: "bg-cyan-500",
  },
  ASSIGNED: {
    label: "Officer Assigned",
    badge: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
    dot: "bg-indigo-500",
  },
  IN_PROGRESS: {
    label: "In Progress",
    badge: "bg-purple-50 text-purple-700 ring-1 ring-purple-200",
    dot: "bg-purple-500",
  },
  COMPLETION_SUBMITTED: {
    label: "Completion Submitted",
    badge: "bg-fuchsia-50 text-fuchsia-700 ring-1 ring-fuchsia-200",
    dot: "bg-fuchsia-500",
  },
  WAITING_FOR_CITIZEN: {
    label: "Awaiting Citizen Confirmation",
    badge: "bg-orange-50 text-orange-700 ring-1 ring-orange-200",
    dot: "bg-orange-500",
  },
  CLOSED: {
    label: "Closed & Resolved",
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  RESOLVED: {
    label: "Resolved",
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  REOPENED: {
    label: "Reopened",
    badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    dot: "bg-rose-500",
  },
  REJECTED: {
    label: "Rejected",
    badge: "bg-red-50 text-red-700 ring-1 ring-red-200",
    dot: "bg-red-500",
  },
};

const PRIORITY_META = {
  HIGH: "bg-red-50 text-red-700 ring-1 ring-red-200",
  MEDIUM: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  LOW: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
};

export function normalizeStatus(status) {
  return String(status || "PENDING")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_");
}

export function getStatusLabel(status) {
  const key = normalizeStatus(status);
  return (
    STATUS_META[key]?.label ||
    key
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase())
  );
}

export function StatusBadge({ status }) {
  const key = normalizeStatus(status);
  const meta = STATUS_META[key] || {
    label: getStatusLabel(key),
    badge: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
    dot: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const key = String(priority || "MEDIUM").toUpperCase();
  const style = PRIORITY_META[key] || PRIORITY_META.MEDIUM;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${style}`}
    >
      {key}
    </span>
  );
}

export function isResolvedStatus(status) {
  const key = normalizeStatus(status);
  return key === "CLOSED" || key === "RESOLVED" || key === "WAITING_FOR_CITIZEN";
}

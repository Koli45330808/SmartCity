import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  Wrench,
  Download,
  TrendingUp,
  Building2,
  MapPinned,
  RefreshCw,
  Timer,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import { getAdminAnalytics } from "../../services/cityService";

const STATUS_COLORS = {
  PENDING: "#f59e0b",
  IN_PROGRESS: "#8b5cf6",
  RESOLVED: "#10b981",
  REJECTED: "#ef4444",
};

function exportAnalyticsCSV(summary) {
  if (!summary) return;
  const headers = ["Group Type", "Name", "Total", "Pending", "In Progress", "Resolved", "Resolution Rate %"];
  const escapeCSV = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

  const rows = [
    ...(summary.departmentPerformance || []).map((d) => [
      "Department",
      d.name,
      d.total,
      d.pending,
      d.inProgress,
      d.resolved,
      d.resolutionRate,
    ]),
    ...(summary.wardAnalysis || []).map((w) => [
      "Ward",
      w.name,
      w.total,
      w.pending,
      w.inProgress,
      w.resolved,
      w.resolutionRate,
    ]),
  ];

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCSV).join(","))
    .join("\r\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "smartcity-live-analytics.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function Analytics() {
  const [monthFilter, setMonthFilter] = useState("All");
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics(selectedMonth = monthFilter) {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminAnalytics(selectedMonth);
      setSummary(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load live analytics."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics(monthFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthFilter]);

  const monthOptions = (summary?.monthlyTrends || []).map((m) => m.month);

  const cards = [
    {
      title: "Total Complaints",
      value: summary?.totalComplaints ?? 0,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Pending / Verified",
      value: summary?.pendingCount ?? 0,
      icon: Clock3,
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "Active Work",
      value: summary?.inProgressCount ?? 0,
      icon: Wrench,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Resolved",
      value: summary?.resolvedCount ?? 0,
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-700",
    },
  ];

  const statusData = (summary?.statusDistribution || []).filter((s) => s.value > 0);
  const monthlyData = summary?.monthlyTrends || [];
  const departmentData = summary?.departmentPerformance || [];
  const wardData = summary?.wardAnalysis || [];

  return (
    <PortalLayout
      role="MUNICIPAL_ADMIN"
      title="City Analytics"
      subtitle="Live complaint metrics, SLA resolution speed & ward performance"
      headerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadAnalytics(monthFilter)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => exportAnalyticsCSV(summary)}
            disabled={!summary}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-50"
          >
            <Download size={15} />
            Export CSV
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Filter */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-bold">Analytics Period</p>
            <p className="text-xs text-slate-500">
              Real-time metrics computed directly from MySQL complaint records
            </p>
          </div>

          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none"
          >
            <option value="All">All Months</option>
            {monthOptions.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Stat cards */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ title, value, icon: Icon, color }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className={`inline-flex rounded-xl p-3 ${color}`}>
                <Icon size={22} />
              </div>
              <p className="mt-4 text-sm text-slate-500">{title}</p>
              <p className="mt-1.5 text-3xl font-extrabold">
                {loading ? "—" : value}
              </p>
            </div>
          ))}
        </div>

        {/* Resolution Rate & Avg Time */}
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 font-bold">
                  <TrendingUp size={20} className="text-emerald-600" />
                  Complaint Resolution Rate
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Percentage of complaints approved or closed
                </p>
              </div>
              <span className="text-3xl font-extrabold text-emerald-600">
                {summary?.resolutionRate ?? 0}%
              </span>
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${summary?.resolutionRate ?? 0}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 font-bold">
                  <Timer size={20} className="text-blue-600" />
                  Average Approval Turnaround
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Mean hours from submission to admin completion approval
                </p>
              </div>
              <span className="text-3xl font-extrabold text-blue-700">
                {summary?.avgResolutionHours ?? 0}h
              </span>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Active Field Officers Available: <strong>{summary?.activeOfficersCount ?? 0}</strong>
            </p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold">Complaint Status Distribution</h2>
            <p className="mt-1 text-xs text-slate-500">
              Current breakdown by workflow status
            </p>
            <div className="mt-5 h-76 w-full">
              {statusData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No complaint data yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={90}
                      label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                    >
                      {statusData.map((item) => (
                        <Cell
                          key={item.name}
                          fill={STATUS_COLORS[item.status] || "#64748b"}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold">Monthly Complaint Trends</h2>
            <p className="mt-1 text-xs text-slate-500">
              Total reported vs resolved issues by month
            </p>
            <div className="mt-5 h-76 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="total"
                    name="Total"
                    fill="#2563eb"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="resolved"
                    name="Resolved"
                    fill="#10b981"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Department Performance */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-slate-100 p-6">
            <Building2 size={21} className="text-blue-700" />
            <h2 className="text-lg font-bold">Department Performance</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Department</th>
                  <th className="px-5 py-3.5 font-semibold">Total</th>
                  <th className="px-5 py-3.5 font-semibold">Pending</th>
                  <th className="px-5 py-3.5 font-semibold">In Progress</th>
                  <th className="px-5 py-3.5 font-semibold">Resolved</th>
                  <th className="px-5 py-3.5 font-semibold">Resolution Rate</th>
                </tr>
              </thead>
              <tbody>
                {departmentData.map((item) => (
                  <tr key={item.name} className="border-t border-slate-100">
                    <td className="px-5 py-4 font-semibold">{item.name}</td>
                    <td className="px-5 py-4">{item.total}</td>
                    <td className="px-5 py-4">{item.pending}</td>
                    <td className="px-5 py-4">{item.inProgress}</td>
                    <td className="px-5 py-4">{item.resolved}</td>
                    <td className="px-5 py-4 font-bold text-emerald-700">
                      {item.resolutionRate}%
                    </td>
                  </tr>
                ))}
                {departmentData.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No department metrics available yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Ward Analysis */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-slate-100 p-6">
            <MapPinned size={21} className="text-blue-700" />
            <h2 className="text-lg font-bold">Ward / Location Analysis</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Ward / Area</th>
                  <th className="px-5 py-3.5 font-semibold">Total</th>
                  <th className="px-5 py-3.5 font-semibold">Pending</th>
                  <th className="px-5 py-3.5 font-semibold">In Progress</th>
                  <th className="px-5 py-3.5 font-semibold">Resolved</th>
                </tr>
              </thead>
              <tbody>
                {wardData.map((item) => (
                  <tr key={item.name} className="border-t border-slate-100">
                    <td className="px-5 py-4 font-semibold">{item.name}</td>
                    <td className="px-5 py-4">{item.total}</td>
                    <td className="px-5 py-4">{item.pending}</td>
                    <td className="px-5 py-4">{item.inProgress}</td>
                    <td className="px-5 py-4">{item.resolved}</td>
                  </tr>
                ))}
                {wardData.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500">
                      No ward metrics available yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}

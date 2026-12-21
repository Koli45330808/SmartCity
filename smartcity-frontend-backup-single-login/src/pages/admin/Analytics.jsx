
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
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
    ArrowLeft,
    BarChart3,
    ClipboardList,
    Clock3,
    CheckCircle2,
    Wrench,
    Download,
    TrendingUp,
    Building2,
    MapPinned,
} from "lucide-react";

// Demo data: replace with backend API response later.
const demoComplaints = [
    { id: 1, month: "May", ward: "Ward 2", department: "Drainage", status: "Resolved" },
    { id: 2, month: "May", ward: "Ward 3", department: "Electrical", status: "Resolved" },
    { id: 3, month: "May", ward: "Ward 5", department: "Road Maintenance", status: "Pending" },
    { id: 4, month: "Jun", ward: "Ward 7", department: "Sanitation", status: "Resolved" },
    { id: 5, month: "Jun", ward: "Ward 2", department: "Drainage", status: "In Progress" },
    { id: 6, month: "Jun", ward: "Ward 5", department: "Road Maintenance", status: "Resolved" },
    { id: 7, month: "Jul", ward: "Ward 3", department: "Electrical", status: "Pending" },
    { id: 8, month: "Jul", ward: "Ward 7", department: "Sanitation", status: "Resolved" },
    { id: 9, month: "Jul", ward: "Ward 5", department: "Road Maintenance", status: "In Progress" },
    { id: 10, month: "Jul", ward: "Ward 2", department: "Drainage", status: "Resolved" },
    { id: 11, month: "Aug", ward: "Ward 3", department: "Electrical", status: "Resolved" },
    { id: 12, month: "Aug", ward: "Ward 7", department: "Sanitation", status: "Pending" },
    { id: 13, month: "Aug", ward: "Ward 5", department: "Road Maintenance", status: "Resolved" },
    { id: 14, month: "Aug", ward: "Ward 2", department: "Drainage", status: "In Progress" },
    { id: 15, month: "Sep", ward: "Ward 7", department: "Sanitation", status: "Resolved" },
    { id: 16, month: "Sep", ward: "Ward 5", department: "Road Maintenance", status: "Pending" },
    { id: 17, month: "Sep", ward: "Ward 3", department: "Electrical", status: "Resolved" },
    { id: 18, month: "Sep", ward: "Ward 2", department: "Drainage", status: "In Progress" },
    { id: 19, month: "Oct", ward: "Ward 5", department: "Road Maintenance", status: "Pending" },
    { id: 20, month: "Oct", ward: "Ward 7", department: "Sanitation", status: "Resolved" },
    { id: 21, month: "Oct", ward: "Ward 3", department: "Electrical", status: "In Progress" },
    { id: 22, month: "Oct", ward: "Ward 2", department: "Drainage", status: "Resolved" },
    { id: 23, month: "Oct", ward: "Ward 5", department: "Road Maintenance", status: "Pending" },
    { id: 24, month: "Oct", ward: "Ward 7", department: "Sanitation", status: "Resolved" },
];

const months = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];

const COLORS = {
    Pending: "#f59e0b",
    "In Progress": "#8b5cf6",
    Resolved: "#10b981",
};

function aggregateBy(items, field) {
    const result = {};

    items.forEach((item) => {
        const key = item[field];
        if (!result[key]) {
            result[key] = {
                name: key,
                total: 0,
                resolved: 0,
                pending: 0,
                inProgress: 0,
            };
        }

        result[key].total += 1;

        if (item.status === "Resolved") result[key].resolved += 1;
        if (item.status === "Pending") result[key].pending += 1;
        if (item.status === "In Progress") result[key].inProgress += 1;
    });

    return Object.values(result).sort(
        (a, b) => b.total - a.total
    );
}

function exportCSV(items) {
    const headers = ["ID", "Month", "Ward", "Department", "Status"];

    function escapeCSV(value) {
        return `"${String(value ?? "").replace(/"/g, '""')}"`;
    }

    const rows = items.map((item) => [
        item.id,
        item.month,
        item.ward,
        item.department,
        item.status,
    ]);

    const csv = [headers, ...rows]
        .map((row) => row.map(escapeCSV).join(","))
        .join("\r\n");

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "smartcity-analytics-demo.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

export default function Analytics() {
    const [monthFilter, setMonthFilter] = useState("All");

    const complaints = useMemo(
        () =>
            monthFilter === "All"
                ? demoComplaints
                : demoComplaints.filter(
                    (item) => item.month === monthFilter
                ),
        [monthFilter]
    );

    const total = complaints.length;
    const pending = complaints.filter(
        (item) => item.status === "Pending"
    ).length;
    const inProgress = complaints.filter(
        (item) => item.status === "In Progress"
    ).length;
    const resolved = complaints.filter(
        (item) => item.status === "Resolved"
    ).length;

    const resolutionRate =
        total === 0 ? 0 : Math.round((resolved / total) * 100);

    const statusData = [
        { name: "Pending", value: pending },
        { name: "In Progress", value: inProgress },
        { name: "Resolved", value: resolved },
    ];

    const monthlyData = months.map((month) => {
        const items = complaints.filter(
            (item) => item.month === month
        );

        return {
            month,
            total: items.length,
            resolved: items.filter(
                (item) => item.status === "Resolved"
            ).length,
        };
    });

    const departmentData = aggregateBy(
        complaints,
        "department"
    );

    const wardData = aggregateBy(complaints, "ward");

    const cards = [
        {
            title: "Total Complaints",
            value: total,
            icon: ClipboardList,
            color: "bg-blue-100 text-blue-700",
        },
        {
            title: "Pending",
            value: pending,
            icon: Clock3,
            color: "bg-amber-100 text-amber-700",
        },
        {
            title: "In Progress",
            value: inProgress,
            icon: Wrench,
            color: "bg-purple-100 text-purple-700",
        },
        {
            title: "Resolved",
            value: resolved,
            icon: CheckCircle2,
            color: "bg-emerald-100 text-emerald-700",
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 p-4 text-slate-900 md:p-9">
            <div className="mx-auto max-w-7xl">
                <Link
                    to="/admin"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
                >
                    <ArrowLeft size={18} />
                    Back to Admin Dashboard
                </Link>

                {/* HEADER */}
                <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-3 text-3xl font-bold">
                            <BarChart3 className="text-blue-700" size={30} />
                            City Analytics
                        </h1>
                        <p className="mt-2 text-slate-500">
                            Monitor civic complaints and municipal performance.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => exportCSV(complaints)}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
                    >
                        <Download size={19} />
                        Export CSV
                    </button>
                </div>

                {/* FILTER */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
                    <div>
                        <p className="font-semibold">Analytics Period</p>
                        <p className="text-xs text-slate-500">
                            Sample data for May–October 2026
                        </p>
                    </div>

                    <select
                        value={monthFilter}
                        onChange={(e) => setMonthFilter(e.target.value)}
                        className="rounded-xl border border-slate-300 bg-white px-5 py-3"
                    >
                        <option value="All">All Months</option>
                        {months.map((month) => (
                            <option key={month} value={month}>
                                {month} 2026
                            </option>
                        ))}
                    </select>
                </div>

                {/* STATS */}
                <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map(({ title, value, icon: Icon, color }) => (
                        <div
                            key={title}
                            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                        >
                            <div className={`inline-flex rounded-xl p-3 ${color}`}>
                                <Icon size={24} />
                            </div>
                            <p className="mt-5 text-sm text-slate-500">
                                {title}
                            </p>
                            <p className="mt-2 text-3xl font-bold">{value}</p>
                        </div>
                    ))}
                </div>

                {/* RESOLUTION RATE */}
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="flex items-center gap-2 font-bold">
                                <TrendingUp size={21} className="text-emerald-600" />
                                Complaint Resolution Rate
                            </p>
                            <p className="mt-2 text-sm text-slate-500">
                                Percentage of complaints marked as resolved.
                            </p>
                        </div>
                        <span className="text-3xl font-bold text-emerald-600">
              {resolutionRate}%
            </span>
                    </div>

                    <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${resolutionRate}%` }}
                        />
                    </div>
                </div>

                {/* CHARTS */}
                <div className="mt-8 grid gap-6 lg:grid-cols-2">
                    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold">
                            Complaint Status Distribution
                        </h2>
                        <p className="mt-2 text-sm text-slate-500">
                            Current distribution by complaint status.
                        </p>

                        <div className="mt-6 h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="45%"
                                        outerRadius={95}
                                        label={({ percent }) =>
                                            `${(percent * 100).toFixed(0)}%`
                                        }
                                    >
                                        {statusData.map((item) => (
                                            <Cell
                                                key={item.name}
                                                fill={COLORS[item.name]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold">
                            Monthly Complaint Trends
                        </h2>
                        <p className="mt-2 text-sm text-slate-500">
                            Total complaints compared with resolved issues.
                        </p>

                        <div className="mt-6 h-80 w-full">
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

                {/* DEPARTMENT PERFORMANCE */}
                <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center gap-3 border-b border-slate-100 p-6">
                        <Building2 size={24} className="text-blue-700" />
                        <h2 className="text-xl font-bold">
                            Department Performance
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                {[
                                    "Department",
                                    "Total",
                                    "Pending",
                                    "In Progress",
                                    "Resolved",
                                    "Resolution Rate",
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
                            {departmentData.map((item) => (
                                <tr
                                    key={item.name}
                                    className="border-t border-slate-100"
                                >
                                    <td className="px-5 py-4 font-semibold">
                                        {item.name}
                                    </td>
                                    <td className="px-5 py-4">{item.total}</td>
                                    <td className="px-5 py-4">{item.pending}</td>
                                    <td className="px-5 py-4">{item.inProgress}</td>
                                    <td className="px-5 py-4">{item.resolved}</td>
                                    <td className="px-5 py-4 font-semibold text-emerald-700">
                                        {Math.round(
                                            (item.resolved / item.total) * 100
                                        )}%
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* WARD ANALYSIS */}
                <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center gap-3 border-b border-slate-100 p-6">
                        <MapPinned size={24} className="text-blue-700" />
                        <h2 className="text-xl font-bold">
                            Ward-Wise Complaint Analysis
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[550px] text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                {[
                                    "Ward",
                                    "Total Complaints",
                                    "Pending",
                                    "In Progress",
                                    "Resolved",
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
                            {wardData.map((item) => (
                                <tr
                                    key={item.name}
                                    className="border-t border-slate-100"
                                >
                                    <td className="px-5 py-4 font-semibold">
                                        {item.name}
                                    </td>
                                    <td className="px-5 py-4">{item.total}</td>
                                    <td className="px-5 py-4">{item.pending}</td>
                                    <td className="px-5 py-4">{item.inProgress}</td>
                                    <td className="px-5 py-4">{item.resolved}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <p className="mt-7 text-center text-xs text-slate-500">
                    Analytics currently uses demonstration records.
                    Data is not synchronized with complaint management.
                </p>
            </div>
        </div>
    );
}


import { useMemo, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { getOfficerJobs } from "../../data/officerJobs";

import {
    Building2,
    LayoutDashboard,
    ClipboardList,
    Clock3,
    Wrench,
    CheckCircle2,
    MapPin,
    Search,
    Menu,
    LogOut,
    UserRound,
    ArrowRight,
    Bell,
    CalendarDays,
    AlertTriangle,
    History,
} from "lucide-react";

// STATUS COLORS
const statusStyles = {
    Assigned: "bg-blue-100 text-blue-700",
    "In Progress": "bg-purple-100 text-purple-700",
    Resolved: "bg-emerald-100 text-emerald-700",
};

// PRIORITY COLORS
const priorityStyles = {
    High: "text-red-600",
    Medium: "text-amber-600",
    Low: "text-emerald-600",
};

// SIDEBAR NAVIGATION
const navigation = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        path: "/officer",
    },
    {
        label: "Assigned Jobs",
        icon: ClipboardList,
        path: "/officer/jobs",
    },
    {
        label: "Work History",
        icon: History,
        path: "/officer/history",
    },
];

export default function OfficerDashboard() {
    const location = useLocation();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    // SHARED JOB DATA
    const [demoJobs, setDemoJobs] = useState(() => getOfficerJobs());

    // REFRESH JOB DATA WHEN RETURNING TO DASHBOARD
    useEffect(() => {
        setDemoJobs(getOfficerJobs());
    }, [location.key]);

    // SEARCH + FILTER
    const filteredJobs = useMemo(() => {
        const query = search.trim().toLowerCase();

        return demoJobs.filter((job) => {
            const matchesSearch = [
                job.id,
                job.title,
                job.category,
                job.location,
            ].some((value) =>
                String(value ?? "")
                    .toLowerCase()
                    .includes(query)
            );

            const matchesStatus =
                statusFilter === "All" ||
                job.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [demoJobs, search, statusFilter]);

    // STATISTICS
    const totalJobs = demoJobs.length;

    const assigned = demoJobs.filter(
        (job) => job.status === "Assigned"
    ).length;

    const inProgress = demoJobs.filter(
        (job) => job.status === "In Progress"
    ).length;

    const resolved = demoJobs.filter(
        (job) => job.status === "Resolved"
    ).length;

    const stats = [
        {
            title: "Total Assigned Jobs",
            value: totalJobs,
            icon: ClipboardList,
            color: "bg-blue-100 text-blue-700",
        },
        {
            title: "Pending Jobs",
            value: assigned,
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
            title: "Completed Jobs",
            value: resolved,
            icon: CheckCircle2,
            color: "bg-emerald-100 text-emerald-700",
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">

            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    className="fixed inset-0 z-30 bg-black/50 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-950 text-white transition-transform lg:translate-x-0 ${
                    sidebarOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                }`}
            >
                {/* LOGO */}
                <Link
                    to="/"
                    className="flex items-center gap-3 border-b border-slate-800 px-6 py-6"
                >
                    <div className="rounded-xl bg-blue-600 p-2">
                        <Building2 size={24} />
                    </div>

                    <span className="text-xl font-bold">
            SmartCity{" "}
                        <span className="text-blue-400">AI</span>
          </span>
                </Link>

                {/* SIDEBAR MENU */}
                <div className="px-5 py-6">
                    <p className="mb-5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Field Officer Portal
                    </p>

                    <nav className="space-y-2">
                        {navigation.map(({ label, icon: Icon, path }) => {
                            const isActive = location.pathname === path;

                            return (
                                <Link
                                    key={path}
                                    to={path}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${
                                        isActive
                                            ? "bg-blue-600 text-white"
                                            : "text-slate-300 hover:bg-slate-800"
                                    }`}
                                >
                                    <Icon size={19} />
                                    {label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* LOGOUT */}
                <div className="mt-auto border-t border-slate-800 p-5">
                    <Link
                        to="/login"
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-300 hover:bg-slate-800"
                    >
                        <LogOut size={19} />
                        Logout
                    </Link>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <div className="lg:ml-64">

                {/* HEADER */}
                <header className="flex min-h-20 items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 md:px-9">

                    <div className="flex min-w-0 items-center gap-4">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden"
                            aria-label="Open sidebar"
                        >
                            <Menu size={25} />
                        </button>

                        <div className="min-w-0">
                            <h1 className="text-lg font-bold sm:text-2xl">
                                Field Officer Dashboard
                            </h1>

                            <p className="text-xs text-slate-500">
                                SmartCity AI Field Operations
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                        <Bell
                            size={20}
                            className="text-slate-500"
                        />

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                            <UserRound size={21} />
                        </div>
                    </div>
                </header>

                {/* DASHBOARD BODY */}
                <main className="mx-auto max-w-7xl space-y-8 p-5 md:p-9">

                    {/* WELCOME */}
                    <div>
                        <h2 className="text-2xl font-bold">
                            Welcome, Field Officer!
                        </h2>

                        <p className="mt-2 text-slate-500">
                            Monitor assigned civic complaints and track field work.
                        </p>
                    </div>

                    {/* STATISTICS */}
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {stats.map(({ title, value, icon: Icon, color }) => (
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

                                <p className="mt-2 text-3xl font-bold">
                                    {value}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* SEARCH AND FILTER */}
                    <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-[1fr_200px]">

                        <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-4">
                            <Search
                                size={19}
                                className="text-slate-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search assigned complaints..."
                                className="w-full py-3 outline-none"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="rounded-xl border border-slate-300 bg-white px-4 py-3"
                        >
                            <option value="All">All Status</option>
                            <option value="Assigned">Assigned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                        </select>
                    </div>

                    {/* JOBS TABLE */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
                            <div>
                                <h3 className="text-xl font-bold">
                                    My Assigned Complaints
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                    {filteredJobs.length} complaint(s) found
                                </p>
                            </div>

                            <Link
                                to="/officer/jobs"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
                            >
                                View All Jobs
                                <ArrowRight size={17} />
                            </Link>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    {[
                                        "Complaint",
                                        "Location",
                                        "Priority",
                                        "Status",
                                        "Assigned Date",
                                        "Action",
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
                                {filteredJobs.map((job) => (
                                    <tr
                                        key={job.id}
                                        className="border-t border-slate-100"
                                    >
                                        {/* COMPLAINT */}
                                        <td className="px-5 py-5">
                                            <p className="font-semibold text-blue-700">
                                                {job.id}
                                            </p>

                                            <p className="mt-1 font-semibold">
                                                {job.title}
                                            </p>

                                            <p className="text-xs text-slate-500">
                                                {job.category}
                                            </p>
                                        </td>

                                        {/* LOCATION */}
                                        <td className="px-5 py-5">
                        <span className="flex items-center gap-2">
                          <MapPin size={16} />
                            {job.location}
                        </span>
                                        </td>

                                        {/* PRIORITY */}
                                        <td className="px-5 py-5">
                        <span
                            className={`font-semibold ${
                                priorityStyles[job.priority] ||
                                "text-slate-700"
                            }`}
                        >
                          {job.priority}
                        </span>
                                        </td>

                                        {/* STATUS */}
                                        <td className="px-5 py-5">
                        <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                statusStyles[job.status] ||
                                "bg-slate-100 text-slate-700"
                            }`}
                        >
                          {job.status}
                        </span>
                                        </td>

                                        {/* ASSIGNED DATE */}
                                        <td className="px-5 py-5">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={16} />
                            {job.assignedDate}
                        </span>
                                        </td>

                                        {/* ACTION */}
                                        <td className="px-5 py-5">
                                            <Link
                                                to={`/officer/jobs/${job.id}`}
                                                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800"
                                            >
                                                View Job
                                                <ArrowRight size={16} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>

                            {filteredJobs.length === 0 && (
                                <div className="p-10 text-center text-slate-500">
                                    No matching assigned complaints found.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* QUICK ACTIONS */}
                    <div className="grid gap-5 md:grid-cols-2">

                        <Link
                            to="/officer/jobs"
                            className="rounded-2xl bg-blue-700 p-7 text-white"
                        >
                            <ClipboardList size={30} />

                            <h3 className="mt-4 text-xl font-bold">
                                View Assigned Jobs
                            </h3>

                            <p className="mt-2 text-blue-100">
                                Review complaints assigned to you.
                            </p>
                        </Link>

                        <Link
                            to="/officer/history"
                            className="rounded-2xl bg-slate-900 p-7 text-white"
                        >
                            <History size={30} />

                            <h3 className="mt-4 text-xl font-bold">
                                Inspection & Work History
                            </h3>

                            <p className="mt-2 text-slate-300">
                                Review inspection notes, completed work,
                                and saved proof filenames.
                            </p>
                        </Link>

                    </div>

                    {/* DEMO NOTICE */}
                    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                        <AlertTriangle
                            size={20}
                            className="shrink-0"
                        />

                        <p>
                            Demo dashboard: complaints are loaded from
                            browser localStorage. Real officer-specific
                            assignments and authorization will be implemented
                            with Spring Boot and MySQL.
                        </p>
                    </div>

                </main>
            </div>
        </div>
    );
}


import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    ClipboardCheck,
    CheckCircle2,
    Clock3,
    Search,
    CalendarDays,
    MapPin,
    FileImage,
    Wrench,
    ArrowRight,
    History,
} from "lucide-react";
import { getOfficerJobs } from "../../data/officerJobs";

const statusStyles = {
    Assigned: "bg-blue-100 text-blue-700",
    "In Progress": "bg-purple-100 text-purple-700",
    Resolved: "bg-emerald-100 text-emerald-700",
};

function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export default function WorkHistory() {
    const [jobs] = useState(() => getOfficerJobs());
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const historyJobs = useMemo(() => {
        const query = search.trim().toLowerCase();

        return jobs
            .filter((job) => {
                const matchesSearch = [
                    job.id,
                    job.title,
                    job.category,
                    job.location,
                    job.inspectionNotes,
                    job.completionNotes,
                ].some((value) =>
                    String(value ?? "")
                        .toLowerCase()
                        .includes(query)
                );

                const matchesStatus =
                    filter === "All" || job.status === filter;

                return matchesSearch && matchesStatus;
            })
            .sort((a, b) =>
                String(b.updatedAt || b.assignedDate).localeCompare(
                    String(a.updatedAt || a.assignedDate)
                )
            );
    }, [jobs, search, filter]);

    const inspectedJobs = jobs.filter(
        (job) =>
            job.status === "In Progress" ||
            job.status === "Resolved"
    ).length;

    const completedJobs = jobs.filter(
        (job) => job.status === "Resolved"
    ).length;

    const pendingJobs = jobs.filter(
        (job) => job.status === "Assigned"
    ).length;

    return (
        <div className="min-h-screen bg-slate-50 p-4 text-slate-900 md:p-9">
            <div className="mx-auto max-w-7xl">
                <Link
                    to="/officer"
                    className="inline-flex items-center gap-2 font-semibold text-blue-700"
                >
                    <ArrowLeft size={18} />
                    Back to Dashboard
                </Link>

                {/* HEADER */}
                <div className="mt-8">
                    <div className="flex items-center gap-3">
                        <History size={30} className="text-blue-700" />
                        <h1 className="text-3xl font-bold">
                            Inspection & Work History
                        </h1>
                    </div>

                    <p className="mt-3 text-slate-500">
                        Review inspection notes, work progress and completed jobs.
                    </p>
                </div>

                {/* STATISTICS */}
                <div className="mt-8 grid gap-5 sm:grid-cols-3">
                    {[
                        {
                            title: "Inspected Jobs",
                            value: inspectedJobs,
                            icon: ClipboardCheck,
                            color: "bg-blue-100 text-blue-700",
                        },
                        {
                            title: "Completed Jobs",
                            value: completedJobs,
                            icon: CheckCircle2,
                            color: "bg-emerald-100 text-emerald-700",
                        },
                        {
                            title: "Awaiting Inspection",
                            value: pendingJobs,
                            icon: Clock3,
                            color: "bg-amber-100 text-amber-700",
                        },
                    ].map(({ title, value, icon: Icon, color }) => (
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

                {/* FILTER */}
                <div className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-[1fr_220px]">
                    <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-4">
                        <Search size={20} className="text-slate-400" />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search inspection history..."
                            className="w-full py-3 outline-none"
                        />
                    </div>

                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-3"
                    >
                        <option value="All">All Jobs</option>
                        <option value="Assigned">Assigned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                    </select>
                </div>

                {/* HISTORY CARDS */}
                <div className="mt-7 space-y-5">
                    {historyJobs.map((job) => (
                        <div
                            key={job.id}
                            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm font-bold text-blue-700">
                                        {job.id}
                                    </p>

                                    <h2 className="mt-2 text-xl font-bold">
                                        {job.title}
                                    </h2>

                                    <p className="mt-2 text-sm text-slate-500">
                                        {job.category}
                                    </p>
                                </div>

                                <span
                                    className={`rounded-full px-4 py-2 text-xs font-semibold ${
                                        statusStyles[job.status] ||
                                        "bg-slate-100 text-slate-700"
                                    }`}
                                >
                  {job.status}
                </span>
                            </div>

                            <div className="mt-5 flex flex-wrap gap-5 text-sm text-slate-600">
                <span className="flex items-center gap-2">
                  <MapPin size={17} />
                    {job.location}
                </span>

                                <span className="flex items-center gap-2">
                  <CalendarDays size={17} />
                  Updated: {formatDate(job.updatedAt)}
                </span>
                            </div>

                            {/* INSPECTION NOTES */}
                            {job.inspectionNotes && (
                                <div className="mt-6 rounded-xl bg-blue-50 p-5">
                                    <p className="flex items-center gap-2 font-semibold text-blue-800">
                                        <ClipboardCheck size={19} />
                                        Inspection Notes
                                    </p>

                                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                                        {job.inspectionNotes}
                                    </p>
                                </div>
                            )}

                            {/* COMPLETION NOTES */}
                            {job.completionNotes && (
                                <div className="mt-4 rounded-xl bg-emerald-50 p-5">
                                    <p className="flex items-center gap-2 font-semibold text-emerald-800">
                                        <Wrench size={19} />
                                        Completion Notes
                                    </p>

                                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                                        {job.completionNotes}
                                    </p>
                                </div>
                            )}

                            {/* PROOF FILENAME */}
                            {job.proofName && (
                                <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 p-4">
                                    <FileImage size={23} className="text-blue-700" />

                                    <div>
                                        <p className="text-sm font-semibold">
                                            Completion Proof
                                        </p>

                                        <p className="mt-1 break-all text-xs text-slate-500">
                                            {job.proofName}
                                        </p>
                                        <p className="mt-1 text-xs text-amber-700">
                                            Filename only — image not uploaded
                                        </p>
                                    </div>
                                </div>
                            )}

                            {!job.inspectionNotes &&
                                !job.completionNotes && (
                                    <p className="mt-5 text-sm text-slate-500">
                                        No inspection or work updates submitted yet.
                                    </p>
                                )}

                            <div className="mt-6 border-t border-slate-100 pt-5">
                                <Link
                                    to={`/officer/jobs/${job.id}`}
                                    className="inline-flex items-center gap-2 font-semibold text-blue-700"
                                >
                                    View Job Details
                                    <ArrowRight size={18} />
                                </Link>
                            </div>
                        </div>
                    ))}

                    {historyJobs.length === 0 && (
                        <div className="rounded-2xl bg-white p-12 text-center text-slate-500">
                            No matching work records found.
                        </div>
                    )}
                </div>

                <p className="mt-7 text-center text-xs text-slate-500">
                    Demo history is generated from the current job records
                    stored in this browser. It is not a complete audit log.
                </p>
            </div>
        </div>
    );
}

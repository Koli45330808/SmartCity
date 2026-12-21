
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Building2,
    MapPinned,
    Plus,
    Search,
    X,
    CheckCircle2,
    Layers,
} from "lucide-react";

const WARD_KEY = "smartcity_demo_wards";
const DEPT_KEY = "smartcity_demo_departments";

const initialDepartments = [
    {
        id: "DEP-001",
        name: "Road Maintenance",
        service: "Road repairs and potholes",
        status: "Active",
    },
    {
        id: "DEP-002",
        name: "Sanitation",
        service: "Garbage and waste management",
        status: "Active",
    },
    {
        id: "DEP-003",
        name: "Electrical",
        service: "Streetlights and electrical maintenance",
        status: "Active",
    },
    {
        id: "DEP-004",
        name: "Drainage",
        service: "Drainage and sewage maintenance",
        status: "Active",
    },
    {
        id: "DEP-005",
        name: "Water Supply",
        service: "Water supply and leakage complaints",
        status: "Active",
    },
];

const initialWards = [
    {
        id: "WARD-001",
        name: "Ward 2",
        area: "Shivajinagar",
        department: "Drainage",
        status: "Active",
    },
    {
        id: "WARD-002",
        name: "Ward 3",
        area: "Kothrud",
        department: "Electrical",
        status: "Active",
    },
    {
        id: "WARD-003",
        name: "Ward 5",
        area: "Hadapsar",
        department: "Road Maintenance",
        status: "Active",
    },
    {
        id: "WARD-004",
        name: "Ward 7",
        area: "Baner",
        department: "Sanitation",
        status: "Active",
    },
];

function readStorage(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        if (!saved) return fallback;
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : fallback;
    } catch {
        return fallback;
    }
}

const inputStyle =
    "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600";

export default function WardsDepartments() {
    const [tab, setTab] = useState("wards");
    const [wards, setWards] = useState(() =>
        readStorage(WARD_KEY, initialWards)
    );
    const [departments, setDepartments] = useState(() =>
        readStorage(DEPT_KEY, initialDepartments)
    );
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [error, setError] = useState("");

    const [wardForm, setWardForm] = useState({
        name: "",
        area: "",
        department: "",
    });

    const [deptForm, setDeptForm] = useState({
        name: "",
        service: "",
    });

    const activeDepartments = departments.filter(
        (department) => department.status === "Active"
    );

    const filteredWards = useMemo(() => {
        const q = search.trim().toLowerCase();
        return wards.filter((ward) =>
            [ward.id, ward.name, ward.area, ward.department]
                .some((value) => value.toLowerCase().includes(q))
        );
    }, [wards, search]);

    const filteredDepartments = useMemo(() => {
        const q = search.trim().toLowerCase();
        return departments.filter((department) =>
            [department.id, department.name, department.service]
                .some((value) => value.toLowerCase().includes(q))
        );
    }, [departments, search]);

    function saveWards(updated) {
        setWards(updated);
        localStorage.setItem(WARD_KEY, JSON.stringify(updated));
    }

    function saveDepartments(updated) {
        setDepartments(updated);
        localStorage.setItem(DEPT_KEY, JSON.stringify(updated));
    }

    function addWard(event) {
        event.preventDefault();
        setError("");

        const name = wardForm.name.trim();
        const area = wardForm.area.trim();

        if (
            wards.some(
                (ward) => ward.name.toLowerCase() === name.toLowerCase()
            )
        ) {
            setError("This ward already exists.");
            return;
        }

        if (
            !activeDepartments.some(
                (department) => department.name === wardForm.department
            )
        ) {
            setError("Please select an active department.");
            return;
        }

        const newWard = {
            id: `WARD-${Date.now()}`,
            name,
            area,
            department: wardForm.department,
            status: "Active",
        };

        saveWards([...wards, newWard]);
        setWardForm({ name: "", area: "", department: "" });
        setShowModal(false);
    }

    function addDepartment(event) {
        event.preventDefault();
        setError("");

        const name = deptForm.name.trim();

        if (
            departments.some(
                (department) =>
                    department.name.toLowerCase() === name.toLowerCase()
            )
        ) {
            setError("This department already exists.");
            return;
        }

        const newDepartment = {
            id: `DEP-${Date.now()}`,
            name,
            service: deptForm.service.trim(),
            status: "Active",
        };

        saveDepartments([...departments, newDepartment]);
        setDeptForm({ name: "", service: "" });
        setShowModal(false);
    }

    function toggleWard(id) {
        saveWards(
            wards.map((ward) =>
                ward.id === id
                    ? {
                        ...ward,
                        status:
                            ward.status === "Active" ? "Inactive" : "Active",
                    }
                    : ward
            )
        );
    }

    function toggleDepartment(id) {
        const department = departments.find((item) => item.id === id);
        if (!department) return;

        if (
            department.status === "Active" &&
            wards.some(
                (ward) =>
                    ward.department === department.name &&
                    ward.status === "Active"
            )
        ) {
            window.alert(
                "Deactivate the wards using this department first."
            );
            return;
        }

        saveDepartments(
            departments.map((item) =>
                item.id === id
                    ? {
                        ...item,
                        status:
                            item.status === "Active" ? "Inactive" : "Active",
                    }
                    : item
            )
        );
    }

    function changeTab(value) {
        setTab(value);
        setSearch("");
        setError("");
    }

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

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">
                            Wards & Departments
                        </h1>
                        <p className="mt-2 text-slate-500">
                            Manage municipal wards and civic service departments.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setError("");
                            setShowModal(true);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
                    >
                        <Plus size={19} />
                        Add {tab === "wards" ? "Ward" : "Department"}
                    </button>
                </div>

                {/* STATISTICS */}
                <div className="mt-8 grid gap-5 sm:grid-cols-3">
                    {[
                        {
                            label: "Total Wards",
                            value: wards.length,
                            icon: MapPinned,
                        },
                        {
                            label: "Departments",
                            value: departments.length,
                            icon: Building2,
                        },
                        {
                            label: "Active Departments",
                            value: activeDepartments.length,
                            icon: CheckCircle2,
                        },
                    ].map(({ label, value, icon: Icon }) => (
                        <div
                            key={label}
                            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                        >
                            <div className="inline-flex rounded-xl bg-blue-100 p-3 text-blue-700">
                                <Icon size={24} />
                            </div>
                            <p className="mt-5 text-sm text-slate-500">{label}</p>
                            <p className="mt-2 text-3xl font-bold">{value}</p>
                        </div>
                    ))}
                </div>

                {/* TABS */}
                <div className="mt-8 flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={() => changeTab("wards")}
                        className={`rounded-xl px-5 py-3 font-semibold ${
                            tab === "wards"
                                ? "bg-blue-700 text-white"
                                : "bg-white text-slate-600"
                        }`}
                    >
                        Wards
                    </button>

                    <button
                        type="button"
                        onClick={() => changeTab("departments")}
                        className={`rounded-xl px-5 py-3 font-semibold ${
                            tab === "departments"
                                ? "bg-blue-700 text-white"
                                : "bg-white text-slate-600"
                        }`}
                    >
                        Departments
                    </button>
                </div>

                {/* SEARCH */}
                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5">
                    <Search size={20} className="text-slate-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={`Search ${tab}...`}
                        className="w-full py-4 outline-none"
                    />
                </div>

                {/* WARDS TABLE */}
                {tab === "wards" && (
                    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        <div className="border-b border-slate-100 p-6">
                            <h2 className="text-xl font-bold">
                                Ward Records ({filteredWards.length})
                            </h2>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[700px] text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    {[
                                        "Ward",
                                        "Area",
                                        "Department",
                                        "Status",
                                        "Action",
                                    ].map((heading) => (
                                        <th key={heading} className="px-5 py-4">
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                                </thead>

                                <tbody>
                                {filteredWards.map((ward) => (
                                    <tr key={ward.id} className="border-t border-slate-100">
                                        <td className="px-5 py-5">
                                            <p className="font-semibold">{ward.name}</p>
                                            <p className="text-xs text-blue-700">{ward.id}</p>
                                        </td>
                                        <td className="px-5 py-5">{ward.area}</td>
                                        <td className="px-5 py-5">{ward.department}</td>
                                        <td className="px-5 py-5">
                        <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                ward.status === "Active"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-red-100 text-red-700"
                            }`}
                        >
                          {ward.status}
                        </span>
                                        </td>
                                        <td className="px-5 py-5">
                                            <button
                                                type="button"
                                                onClick={() => toggleWard(ward.id)}
                                                className="font-semibold text-blue-700"
                                            >
                                                {ward.status === "Active"
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                            {filteredWards.length === 0 && (
                                <p className="p-8 text-center text-slate-500">
                                    No wards found.
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* DEPARTMENTS TABLE */}
                {tab === "departments" && (
                    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        <div className="border-b border-slate-100 p-6">
                            <h2 className="text-xl font-bold">
                                Departments ({filteredDepartments.length})
                            </h2>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[700px] text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    {[
                                        "Department",
                                        "Service",
                                        "Status",
                                        "Action",
                                    ].map((heading) => (
                                        <th key={heading} className="px-5 py-4">
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                                </thead>

                                <tbody>
                                {filteredDepartments.map((department) => (
                                    <tr
                                        key={department.id}
                                        className="border-t border-slate-100"
                                    >
                                        <td className="px-5 py-5">
                                            <p className="font-semibold">{department.name}</p>
                                            <p className="text-xs text-blue-700">
                                                {department.id}
                                            </p>
                                        </td>
                                        <td className="px-5 py-5">{department.service}</td>
                                        <td className="px-5 py-5">
                        <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                department.status === "Active"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-red-100 text-red-700"
                            }`}
                        >
                          {department.status}
                        </span>
                                        </td>
                                        <td className="px-5 py-5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleDepartment(department.id)
                                                }
                                                className="font-semibold text-blue-700"
                                            >
                                                {department.status === "Active"
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                            {filteredDepartments.length === 0 && (
                                <p className="p-8 text-center text-slate-500">
                                    No departments found.
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* ADD MODAL */}
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-label={`Add ${tab === "wards" ? "ward" : "department"}`}
                            className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-xl"
                        >
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-bold">
                                    Add {tab === "wards" ? "Ward" : "Department"}
                                </h2>

                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    aria-label="Close"
                                >
                                    <X size={23} />
                                </button>
                            </div>

                            {tab === "wards" ? (
                                <form onSubmit={addWard} className="mt-6 space-y-5">
                                    <div>
                                        <label className="font-semibold">Ward Name</label>
                                        <input
                                            required
                                            value={wardForm.name}
                                            onChange={(e) =>
                                                setWardForm({
                                                    ...wardForm,
                                                    name: e.target.value,
                                                })
                                            }
                                            placeholder="e.g. Ward 8"
                                            className={inputStyle}
                                        />
                                    </div>

                                    <div>
                                        <label className="font-semibold">Area</label>
                                        <input
                                            required
                                            value={wardForm.area}
                                            onChange={(e) =>
                                                setWardForm({
                                                    ...wardForm,
                                                    area: e.target.value,
                                                })
                                            }
                                            placeholder="e.g. Wakad"
                                            className={inputStyle}
                                        />
                                    </div>

                                    <div>
                                        <label className="font-semibold">
                                            Assigned Department
                                        </label>
                                        <select
                                            required
                                            value={wardForm.department}
                                            onChange={(e) =>
                                                setWardForm({
                                                    ...wardForm,
                                                    department: e.target.value,
                                                })
                                            }
                                            className={inputStyle}
                                        >
                                            <option value="">Select department</option>
                                            {activeDepartments.map((department) => (
                                                <option
                                                    key={department.id}
                                                    value={department.name}
                                                >
                                                    {department.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {error && (
                                        <p className="text-sm text-red-600">{error}</p>
                                    )}

                                    <button
                                        type="submit"
                                        className="w-full rounded-xl bg-blue-700 py-3 font-semibold text-white"
                                    >
                                        Save Ward
                                    </button>
                                </form>
                            ) : (
                                <form onSubmit={addDepartment} className="mt-6 space-y-5">
                                    <div>
                                        <label className="font-semibold">
                                            Department Name
                                        </label>
                                        <input
                                            required
                                            value={deptForm.name}
                                            onChange={(e) =>
                                                setDeptForm({
                                                    ...deptForm,
                                                    name: e.target.value,
                                                })
                                            }
                                            placeholder="e.g. Public Health"
                                            className={inputStyle}
                                        />
                                    </div>

                                    <div>
                                        <label className="font-semibold">
                                            Service Description
                                        </label>
                                        <textarea
                                            required
                                            rows={3}
                                            value={deptForm.service}
                                            onChange={(e) =>
                                                setDeptForm({
                                                    ...deptForm,
                                                    service: e.target.value,
                                                })
                                            }
                                            placeholder="Describe the department services"
                                            className={inputStyle}
                                        />
                                    </div>

                                    {error && (
                                        <p className="text-sm text-red-600">{error}</p>
                                    )}

                                    <button
                                        type="submit"
                                        className="w-full rounded-xl bg-blue-700 py-3 font-semibold text-white"
                                    >
                                        Save Department
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                )}

                <div className="mt-6 flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
                    <Layers size={20} className="shrink-0" />
                    <p>
                        Demo records are saved in this browser only. Ward-to-department
                        relationships will be managed by the Spring Boot backend
                        after integration.
                    </p>
                </div>
            </div>
        </div>
    );
}

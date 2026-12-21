
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  LayoutDashboard,
  ClipboardList,
  Users,
  MapPinned,
  LogOut,
  Menu,
  X,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  ArrowUpRight,
  BarChart3,
  RefreshCw,
} from "lucide-react";

import { getAllAdminComplaints } from "../../services/adminComplaintService";
import { logoutUser } from "../../services/authService";

const menu = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/admin",
  },
  {
    name: "Manage Complaints",
    icon: ClipboardList,
    path: "/admin/complaints",
  },
  {
    name: "Field Officers",
    icon: Users,
    path: "/admin/officers",
  },
  {
    name: "Wards & Departments",
    icon: MapPinned,
    path: "/admin/wards",
  },
  {
    name: "Analytics",
    icon: BarChart3,
    path: "/admin/analytics",
  },
];

const statusStyle = {
  PENDING: "bg-amber-100 text-amber-700",
  VERIFIED: "bg-cyan-100 text-cyan-700",
  ASSIGNED: "bg-indigo-100 text-indigo-700",
  IN_PROGRESS: "bg-purple-100 text-purple-700",
  RESOLVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
};

function formatStatus(status) {
  return String(status || "PENDING")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? "Not available"
    : parsed.toLocaleString("en-IN");
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const data = await getAllAdminComplaints();

      if (!Array.isArray(data)) {
        throw new Error("Invalid complaints response");
      }

      setComplaints(data);
    } catch (err) {
      console.error("Admin dashboard error:", err);

      setError(
        err.response?.status === 403
          ? "Access denied. Please log in as Municipal Admin."
          : err.response?.status === 401
          ? "Your session has expired. Please log in again."
          : "Unable to load dashboard data. Check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function fetchDashboard() {
      try {
        const data = await getAllAdminComplaints();

        if (!Array.isArray(data)) {
          throw new Error("Invalid complaints response");
        }

        if (active) {
          setComplaints(data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.status === 403
              ? "Access denied. Please log in as Municipal Admin."
              : err.response?.status === 401
              ? "Your session has expired. Please log in again."
              : "Unable to load dashboard data. Check your backend connection."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchDashboard();

    return () => {
      active = false;
    };
  }, []);

  const stats = [
    {
      title: "Total Complaints",
      value: complaints.length,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Pending Review",
      value: complaints.filter(
        (complaint) => complaint.status === "PENDING"
      ).length,
      icon: Clock,
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "In Progress",
      value: complaints.filter(
        (complaint) => complaint.status === "IN_PROGRESS"
      ).length,
      icon: Wrench,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Resolved",
      value: complaints.filter(
        (complaint) => complaint.status === "RESOLVED"
      ).length,
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-700",
    },
  ];

  const recentComplaints = [...complaints]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  function handleLogout() {
    logoutUser();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-950 text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link
          to="/"
          className="flex items-center gap-3 border-b border-white/10 px-6 py-6"
        >
          <div className="rounded-xl bg-blue-600 p-2">
            <Building2 size={25} />
          </div>

          <div>
            <h2 className="text-xl font-bold">SmartCity AI</h2>
            <p className="text-xs text-slate-400">
              Municipal Admin
            </p>
          </div>
        </Link>

        <nav className="flex-1 space-y-2 px-4 py-6">
          {menu.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  item.path === "/admin"
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-300 hover:bg-red-500/10"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="min-h-screen lg:ml-64">
        {/* HEADER */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={24} />
            </button>

            <div>
              <h1 className="text-lg font-bold md:text-xl">
                Municipal Admin Dashboard
              </h1>
              <p className="text-xs text-slate-500">
                SmartCity AI Management Portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </header>

        <main className="mx-auto max-w-7xl space-y-8 p-4 md:p-8">
          {/* WELCOME */}
          <section>
            <h2 className="text-3xl font-bold">
              Welcome, Municipal Admin!
            </h2>
            <p className="mt-2 text-slate-500">
              Monitor and manage complaints reported by citizens.
            </p>
          </section>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
              <AlertTriangle size={20} className="shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {/* STATISTICS */}
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={25} />
                    </div>
                  </div>

                  <p className="mt-5 text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-2 text-3xl font-bold">
                    {loading
                      ? "..."
                      : error
                      ? "—"
                      : stat.value}
                  </h3>
                </div>
              );
            })}
          </section>

          {/* RECENT COMPLAINTS */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-6">
              <div>
                <h3 className="text-xl font-bold">
                  Recent City Complaints
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Latest complaints reported by citizens.
                </p>
              </div>

              <Link
                to="/admin/complaints"
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700"
              >
                Manage All
                <ArrowUpRight size={16} />
              </Link>
            </div>

            {loading ? (
              <p className="p-8 text-center text-slate-500">
                Loading complaints...
              </p>
            ) : error ? (
              <p className="p-8 text-center text-red-600">
                Complaint data is currently unavailable.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      {[
                        "Complaint ID",
                        "Issue",
                        "Location",
                        "Reported",
                        "Status",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-6 py-4 font-semibold"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {recentComplaints.map((complaint) => (
                      <tr
                        key={complaint.id}
                        className="border-t border-slate-100"
                      >
                        <td className="px-6 py-5 font-semibold text-blue-700">
                          #{complaint.id}
                        </td>

                        <td className="px-6 py-5">
                          <p className="font-semibold">
                            {complaint.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {complaint.category}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          {complaint.location}
                        </td>

                        <td className="px-6 py-5">
                          {formatDate(complaint.createdAt)}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              statusStyle[complaint.status] ||
                              "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {formatStatus(complaint.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {recentComplaints.length === 0 && (
                  <p className="p-8 text-center text-slate-500">
                    No complaints have been submitted yet.
                  </p>
                )}
              </div>
            )}
          </section>

          {/* QUICK ACTIONS */}
          <section className="grid gap-5 md:grid-cols-2">
            <Link
              to="/admin/complaints"
              className="rounded-2xl bg-blue-700 p-7 text-white transition hover:bg-blue-800"
            >
              <ClipboardList size={30} />
              <h3 className="mt-4 text-xl font-bold">
                Manage Complaints
              </h3>
              <p className="mt-2 text-blue-100">
                Review real complaints submitted by citizens.
              </p>
            </Link>

            <Link
              to="/admin/officers"
              className="rounded-2xl bg-slate-900 p-7 text-white transition hover:bg-slate-800"
            >
              <Users size={30} />
              <h3 className="mt-4 text-xl font-bold">
                Manage Field Officers
              </h3>
              <p className="mt-2 text-slate-300">
                View field officers and their assignments.
              </p>
            </Link>
          </section>
        </main>
      </div>
    </div>
  );
}

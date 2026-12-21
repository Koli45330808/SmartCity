import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  MapPinned,
  Plus,
  Search,
  X,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import {
  createDepartment,
  createWard,
  getDepartments,
  getWards,
  toggleDepartment,
  toggleWard,
} from "../../services/cityService";

const inputStyle =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600";

export default function WardsDepartments() {
  const [tab, setTab] = useState("wards");
  const [wards, setWards] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");

  const [wardForm, setWardForm] = useState({
    name: "",
    area: "",
    departmentId: "",
  });

  const [deptForm, setDeptForm] = useState({
    name: "",
    service: "",
  });

  async function loadAll() {
    setLoading(true);
    setPageError("");
    try {
      const [wardsRes, deptsRes] = await Promise.all([
        getWards(),
        getDepartments(),
      ]);
      setWards(Array.isArray(wardsRes) ? wardsRes : []);
      setDepartments(Array.isArray(deptsRes) ? deptsRes : []);
    } catch (err) {
      setPageError(
        err.response?.data?.message || "Unable to load wards and departments."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const activeDepartments = departments.filter((d) => d.active);

  const filteredWards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return wards.filter((w) =>
      [w.code, w.name, w.area, w.department].some((v) =>
        String(v || "").toLowerCase().includes(q)
      )
    );
  }, [wards, search]);

  const filteredDepartments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return departments.filter((d) =>
      [d.code, d.name, d.service].some((v) =>
        String(v || "").toLowerCase().includes(q)
      )
    );
  }, [departments, search]);

  async function addWard(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const created = await createWard({
        name: wardForm.name.trim(),
        area: wardForm.area.trim(),
        departmentId: Number(wardForm.departmentId),
      });
      setWards((prev) => [...prev, created]);
      setWardForm({ name: "", area: "", departmentId: "" });
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add ward.");
    } finally {
      setSaving(false);
    }
  }

  async function addDepartment(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const created = await createDepartment({
        name: deptForm.name.trim(),
        service: deptForm.service.trim(),
      });
      setDepartments((prev) => [...prev, created]);
      setDeptForm({ name: "", service: "" });
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add department.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleWard(id) {
    setPageError("");
    try {
      const updated = await toggleWard(id);
      setWards((prev) => prev.map((w) => (w.id === id ? updated : w)));
    } catch (err) {
      setPageError(err.response?.data?.message || "Unable to update ward.");
    }
  }

  async function handleToggleDepartment(id) {
    setPageError("");
    try {
      const updated = await toggleDepartment(id);
      setDepartments((prev) => prev.map((d) => (d.id === id ? updated : d)));
    } catch (err) {
      setPageError(
        err.response?.data?.message || "Unable to update department."
      );
    }
  }

  function changeTab(value) {
    setTab(value);
    setSearch("");
    setError("");
  }

  return (
    <PortalLayout
      role="MUNICIPAL_ADMIN"
      title="Wards & Departments"
      subtitle="Manage municipal wards and civic service departments in MySQL"
      headerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setError("");
              setShowModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
          >
            <Plus size={15} />
            Add {tab === "wards" ? "Ward" : "Department"}
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {pageError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {pageError}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-3">
          {[
            { label: "Total Wards", value: wards.length, icon: MapPinned },
            { label: "Departments", value: departments.length, icon: Building2 },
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
                <Icon size={22} />
              </div>
              <p className="mt-4 text-sm text-slate-500">{label}</p>
              <p className="mt-1.5 text-3xl font-extrabold">{value}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => changeTab("wards")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold ${
              tab === "wards"
                ? "bg-blue-700 text-white"
                : "border border-slate-200 bg-white text-slate-600"
            }`}
          >
            Wards
          </button>
          <button
            type="button"
            onClick={() => changeTab("departments")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold ${
              tab === "departments"
                ? "bg-blue-700 text-white"
                : "border border-slate-200 bg-white text-slate-600"
            }`}
          >
            Departments
          </button>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 shadow-sm">
          <Search size={18} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${tab}...`}
            className="w-full py-3.5 text-sm outline-none"
          />
        </div>

        {tab === "wards" && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold">
                Ward Records ({filteredWards.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Ward</th>
                    <th className="px-5 py-3.5">Area</th>
                    <th className="px-5 py-3.5">Department</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredWards.map((ward) => (
                    <tr key={ward.id} className="border-t border-slate-100">
                      <td className="px-5 py-4">
                        <p className="font-semibold">{ward.name}</p>
                        <p className="text-xs text-blue-700">{ward.code}</p>
                      </td>
                      <td className="px-5 py-4">{ward.area}</td>
                      <td className="px-5 py-4">{ward.department}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            ward.active
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {ward.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleWard(ward.id)}
                          className="text-xs font-bold text-blue-700 hover:underline"
                        >
                          {ward.active ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!loading && filteredWards.length === 0 && (
                <p className="p-8 text-center text-sm text-slate-500">
                  No wards found.
                </p>
              )}
            </div>
          </div>
        )}

        {tab === "departments" && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold">
                Departments ({filteredDepartments.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Department</th>
                    <th className="px-5 py-3.5">Service</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDepartments.map((department) => (
                    <tr
                      key={department.id}
                      className="border-t border-slate-100"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold">{department.name}</p>
                        <p className="text-xs text-blue-700">
                          {department.code}
                        </p>
                      </td>
                      <td className="px-5 py-4">{department.service}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            department.active
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {department.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleDepartment(department.id)
                          }
                          className="text-xs font-bold text-blue-700 hover:underline"
                        >
                          {department.active ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!loading && filteredDepartments.length === 0 && (
                <p className="p-8 text-center text-sm text-slate-500">
                  No departments found.
                </p>
              )}
            </div>
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">
                  Add {tab === "wards" ? "Ward" : "Department"}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  aria-label="Close"
                >
                  <X size={21} />
                </button>
              </div>

              {tab === "wards" ? (
                <form onSubmit={addWard} className="mt-5 space-y-4">
                  <div>
                    <label className="text-sm font-semibold">Ward Name</label>
                    <input
                      required
                      value={wardForm.name}
                      onChange={(e) =>
                        setWardForm({ ...wardForm, name: e.target.value })
                      }
                      placeholder="e.g. Ward 8"
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold">Area</label>
                    <input
                      required
                      value={wardForm.area}
                      onChange={(e) =>
                        setWardForm({ ...wardForm, area: e.target.value })
                      }
                      placeholder="e.g. Wakad"
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold">
                      Assigned Department
                    </label>
                    <select
                      required
                      value={wardForm.departmentId}
                      onChange={(e) =>
                        setWardForm({
                          ...wardForm,
                          departmentId: e.target.value,
                        })
                      }
                      className={inputStyle}
                    >
                      <option value="">Select department</option>
                      {activeDepartments.map((department) => (
                        <option key={department.id} value={department.id}>
                          {department.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {error && <p className="text-sm text-red-600">{error}</p>}
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-xl bg-blue-700 py-3 text-sm font-bold text-white disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Ward"}
                  </button>
                </form>
              ) : (
                <form onSubmit={addDepartment} className="mt-5 space-y-4">
                  <div>
                    <label className="text-sm font-semibold">
                      Department Name
                    </label>
                    <input
                      required
                      value={deptForm.name}
                      onChange={(e) =>
                        setDeptForm({ ...deptForm, name: e.target.value })
                      }
                      placeholder="e.g. Public Health"
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold">
                      Service Description
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={deptForm.service}
                      onChange={(e) =>
                        setDeptForm({ ...deptForm, service: e.target.value })
                      }
                      placeholder="Describe the department services"
                      className={inputStyle}
                    />
                  </div>
                  {error && <p className="text-sm text-red-600">{error}</p>}
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-xl bg-blue-700 py-3 text-sm font-bold text-white disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Department"}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

import { useCallback, useEffect, useState } from "react";
import {
  UserPlus,
  Users,
  RefreshCw,
  Search,
  X,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";

import PortalLayout from "../../components/PortalLayout";
import {
  createOfficer,
  getOfficers,
  toggleOfficerActive,
} from "../../services/adminOfficerService";

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
};

export default function FieldOfficers() {
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOfficers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getOfficers();
      if (!Array.isArray(data)) {
        throw new Error("Invalid officer list response");
      }
      setOfficers(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load field officers."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOfficers();
  }, [loadOfficers]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function openForm() {
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowPassword(false);
    setShowForm(true);
  }

  function closeForm() {
    if (saving) return;
    setShowForm(false);
    setForm(emptyForm);
    setShowPassword(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    setSaving(true);
    try {
      const newOfficer = await createOfficer({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password,
      });

      setOfficers((previous) => [
        newOfficer,
        ...previous.filter((o) => o.id !== newOfficer.id),
      ]);
      setSuccess(`Field Officer ${newOfficer.fullName} registered successfully.`);
      setForm(emptyForm);
      setShowPassword(false);
      setShowForm(false);
      await loadOfficers();
    } catch (err) {
      const data = err.response?.data;
      setError(
        data?.message ||
          data?.detail ||
          err.message ||
          "Failed to register field officer."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(id) {
    setError("");
    try {
      const updated = await toggleOfficerActive(id);
      setOfficers((prev) => prev.map((o) => (o.id === id ? updated : o)));
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update officer status."
      );
    }
  }

  const filteredOfficers = officers.filter((officer) => {
    const value = [officer.id, officer.fullName, officer.email, officer.phone]
      .join(" ")
      .toLowerCase();
    return value.includes(search.toLowerCase());
  });

  const activeCount = officers.filter((o) => o.active === true).length;

  return (
    <PortalLayout
      role="MUNICIPAL_ADMIN"
      title="Field Officer Management"
      subtitle="Register municipal officers, monitor workloads, and manage status"
      headerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadOfficers}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            type="button"
            onClick={openForm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
          >
            <UserPlus size={15} />
            Add Officer
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <Users className="text-blue-600" size={24} />
              <span className="text-sm font-medium text-slate-600">
                Total Officers
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold">{officers.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-emerald-600" size={24} />
              <span className="text-sm font-medium text-slate-600">
                Active Officers
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold">{activeCount}</p>
          </div>
        </div>

        {success && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
          >
            {success}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="relative">
            <Search size={18} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email, phone or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">ID</th>
                  <th className="px-5 py-3.5">Officer Name</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Workload</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      Loading officers...
                    </td>
                  </tr>
                ) : filteredOfficers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No field officers found.
                    </td>
                  </tr>
                ) : (
                  filteredOfficers.map((officer) => (
                    <tr
                      key={officer.id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-bold text-blue-700">
                        #{officer.id}
                      </td>
                      <td className="px-5 py-4 font-semibold">
                        {officer.fullName}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p>{officer.email}</p>
                        <p className="mt-0.5 text-slate-400">{officer.phone}</p>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <span className="mr-2 rounded-lg bg-purple-50 px-2.5 py-1 font-semibold text-purple-700">
                          {officer.inProgressCount ?? 0} Active
                        </span>
                        <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                          {officer.completedCount ?? 0} Done
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            officer.active
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {officer.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(officer.id)}
                          className="text-xs font-bold text-blue-700 hover:underline"
                        >
                          {officer.active ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="officer-form-title"
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b p-5">
                <h2 id="officer-form-title" className="text-lg font-bold">
                  Register Field Officer
                </h2>
                <button
                  onClick={closeForm}
                  disabled={saving}
                  aria-label="Close registration form"
                >
                  <X size={21} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 p-6">
                <div>
                  <label
                    htmlFor="officer-fullName"
                    className="mb-1.5 block text-sm font-semibold"
                  >
                    Full Name
                  </label>
                  <input
                    id="officer-fullName"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    maxLength={100}
                    className="w-full rounded-xl border p-3 text-sm"
                    placeholder="Enter officer name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="officer-email"
                    className="mb-1.5 block text-sm font-semibold"
                  >
                    Email Address
                  </label>
                  <input
                    id="officer-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border p-3 text-sm"
                    placeholder="officer@example.com"
                  />
                </div>

                <div>
                  <label
                    htmlFor="officer-phone"
                    className="mb-1.5 block text-sm font-semibold"
                  >
                    Phone Number
                  </label>
                  <input
                    id="officer-phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    maxLength={15}
                    className="w-full rounded-xl border p-3 text-sm"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label
                    htmlFor="officer-password"
                    className="mb-1.5 block text-sm font-semibold"
                  >
                    Temporary Password
                  </label>
                  <div className="relative">
                    <input
                      id="officer-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={handleChange}
                      required
                      minLength={12}
                      autoComplete="new-password"
                      className="w-full rounded-xl border p-3 pr-12 text-sm"
                      placeholder="Minimum 12 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-3 text-slate-500"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeForm}
                    disabled={saving}
                    className="flex-1 rounded-xl border py-3 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 rounded-xl bg-blue-700 py-3 text-sm font-bold text-white disabled:opacity-50"
                  >
                    {saving ? "Registering..." : "Register Officer"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

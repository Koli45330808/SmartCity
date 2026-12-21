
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

import {
  createOfficer,
  getOfficers,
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

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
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

      setSuccess(
        `Field Officer ${newOfficer.fullName} registered successfully.`
      );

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

  const filteredOfficers = officers.filter((officer) => {
    const value = [
      officer.id,
      officer.fullName,
      officer.email,
      officer.phone,
    ]
      .join(" ")
      .toLowerCase();

    return value.includes(search.toLowerCase());
  });

  const activeCount = officers.filter(
    (officer) => officer.active === true
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Field Officer Management
            </h1>

            <p className="text-slate-500 mt-2">
              Register and manage municipal field officers.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={loadOfficers}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-3 border rounded-xl bg-white hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw size={18} />
              Refresh
            </button>

            <button
              onClick={openForm}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-700 text-white hover:bg-blue-800"
            >
              <UserPlus size={18} />
              Add Officer
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl shadow-sm border p-6">
            <div className="flex items-center gap-3">
              <Users className="text-blue-600" size={28} />
              <span className="text-slate-600">
                Total Officers
              </span>
            </div>

            <p className="text-3xl font-bold mt-4">
              {officers.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border p-6">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-green-600" size={28} />
              <span className="text-slate-600">
                Active Officers
              </span>
            </div>

            <p className="text-3xl font-bold mt-4">
              {activeCount}
            </p>
          </div>
        </div>

        {/* Messages */}
        {success && (
          <div
            role="status"
            className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl"
          >
            {success}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl"
          >
            {error}
          </div>
        )}

        {/* Search */}
        <div className="bg-white rounded-2xl border shadow-sm p-4">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search by name, email, phone or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border rounded-xl pl-10 pr-4 py-3"
            />
          </div>
        </div>

        {/* Officer Table */}
        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Officer Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-center p-8 text-slate-500"
                    >
                      Loading officers...
                    </td>
                  </tr>
                ) : filteredOfficers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-center p-8 text-slate-500"
                    >
                      No field officers found.
                    </td>
                  </tr>
                ) : (
                  filteredOfficers.map((officer) => (
                    <tr
                      key={officer.id}
                      className="border-t hover:bg-slate-50"
                    >
                      <td className="p-4">
                        #{officer.id}
                      </td>

                      <td className="p-4 font-medium">
                        {officer.fullName}
                      </td>

                      <td className="p-4">
                        {officer.email}
                      </td>

                      <td className="p-4">
                        {officer.phone}
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            officer.active
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {officer.active
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Registration Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="officer-form-title"
              className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b p-5">
                <h2
                  id="officer-form-title"
                  className="text-xl font-bold"
                >
                  Register Field Officer
                </h2>

                <button
                  onClick={closeForm}
                  disabled={saving}
                  aria-label="Close registration form"
                >
                  <X size={22} />
                </button>
              </div>

              <form
                onSubmit={handleSubmit}
                className="p-6 space-y-4"
              >
                <div>
                  <label
                    htmlFor="officer-fullName"
                    className="block font-medium mb-2"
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
                    className="w-full border rounded-lg p-3"
                    placeholder="Enter officer name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="officer-email"
                    className="block font-medium mb-2"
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
                    className="w-full border rounded-lg p-3"
                    placeholder="officer@example.com"
                  />
                </div>

                <div>
                  <label
                    htmlFor="officer-phone"
                    className="block font-medium mb-2"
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
                    className="w-full border rounded-lg p-3"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label
                    htmlFor="officer-password"
                    className="block font-medium mb-2"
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
                      className="w-full border rounded-lg p-3 pr-12"
                      placeholder="Minimum 12 characters"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      className="absolute right-3 top-3 text-slate-500"
                    >
                      {showPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 mt-2">
                    Use a unique password. Do not reuse an
                    Admin password.
                  </p>
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={closeForm}
                    disabled={saving}
                    className="flex-1 border rounded-xl py-3"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-blue-700 text-white rounded-xl py-3 disabled:opacity-50"
                  >
                    {saving
                      ? "Registering..."
                      : "Register Officer"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

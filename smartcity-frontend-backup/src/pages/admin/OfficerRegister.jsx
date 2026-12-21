
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HardHat, ArrowLeft } from "lucide-react";
import { createOfficer } from "../../services/adminOfficerService";

export default function OfficerRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    setLoading(true);

    try {
      await createOfficer({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password,
      });

      alert("Field Officer registered successfully!");
      navigate("/admin/officers");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to register Field Officer."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg">
        <Link
          to="/admin/officers"
          className="flex items-center gap-2 text-green-700 mb-6"
        >
          <ArrowLeft size={18} />
          Back to Officers
        </Link>

        <div className="flex justify-center mb-4">
          <HardHat size={42} className="text-green-700" />
        </div>

        <h1 className="text-3xl font-bold text-center">
          Field Officer Registration
        </h1>

        <p className="text-center text-gray-500 mt-2 mb-6">
          Register a new Municipal Field Officer
        </p>

        {error && (
          <p role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="fullName"
            placeholder="Officer Full Name"
            value={form.fullName}
            onChange={handleChange}
            required
            className="w-full border p-3 rounded-xl"
          />

          <input
            name="email"
            type="email"
            placeholder="Officer Email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full border p-3 rounded-xl"
          />

          <input
            name="phone"
            type="tel"
            placeholder="Officer Phone Number"
            value={form.phone}
            onChange={handleChange}
            required
            className="w-full border p-3 rounded-xl"
          />

          <input
            name="password"
            type="password"
            placeholder="Temporary Password (12+ characters)"
            value={form.password}
            onChange={handleChange}
            minLength={12}
            required
            autoComplete="new-password"
            className="w-full border p-3 rounded-xl"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-700 text-white p-3 rounded-xl font-bold hover:bg-green-800 disabled:opacity-50"
          >
            {loading ? "Registering..." : "Register Field Officer"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          Only authorized Municipal Admin users can register officers.
        </p>
      </div>
    </div>
  );
}

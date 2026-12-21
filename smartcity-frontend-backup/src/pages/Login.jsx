
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Loader2,
} from "lucide-react";

import {
  loginUser,
  saveSession,
  getDashboardPath,
} from "../services/authService";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(name, value) {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await loginUser(
        form.email.trim(),
        form.password
      );

      if (!response.token || !response.role) {
        throw new Error("Invalid login response from server");
      }

      saveSession(response);

      const dashboardPath = getDashboardPath(response.role);

      navigate(dashboardPath, { replace: true });
    } catch (err) {
      const status = err.response?.status;

      if (status === 401) {
        setError("Invalid email or password.");
      } else if (status === 403) {
        setError("Access denied or account disabled.");
      } else if (err.code === "ERR_NETWORK") {
        setError(
          "Cannot connect to backend. Check Spring Boot and CORS."
        );
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Login failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <Link
          to="/"
          className="mb-8 flex items-center gap-3"
        >
          <div className="rounded-xl bg-blue-700 p-3 text-white">
            <Building2 size={26} />
          </div>

          <span className="text-2xl font-bold">
            SmartCity{" "}
            <span className="text-blue-700">AI</span>
          </span>
        </Link>

        <h1 className="text-3xl font-bold">
          Welcome Back
        </h1>

        <p className="mt-2 text-slate-500">
          Sign in to manage and track your civic complaints.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-4">
              <Mail
                size={19}
                className="text-slate-400"
              />

              <input
                type="email"
                required
                autoComplete="email"
                placeholder="Enter your email"
                className="w-full py-3 outline-none"
                value={form.email}
                onChange={(e) =>
                  update("email", e.target.value)
                }
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-4">
              <Lock
                size={19}
                className="text-slate-400"
              />

              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                className="w-full py-3 outline-none"
                value={form.password}
                onChange={(e) =>
                  update("password", e.target.value)
                }
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />

              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2
                  size={18}
                  className="animate-spin"
                />
                Signing In...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-slate-600">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-blue-700"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}

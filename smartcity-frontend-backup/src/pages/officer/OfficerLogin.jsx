
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HardHat, Eye, EyeOff } from "lucide-react";
import {
  loginForRole,
  getDashboardPath,
} from "../../services/authService";

export default function OfficerLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await loginForRole(
        email,
        password,
        "FIELD_OFFICER"
      );

      navigate(getDashboardPath(user.role), {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Officer login failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="flex justify-center mb-4">
          <div className="bg-amber-100 p-4 rounded-full">
            <HardHat
              size={36}
              className="text-amber-700"
            />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center text-slate-900">
          Field Officer Login
        </h1>

        <p className="text-center text-slate-500 mt-2 mb-7">
          SmartCity AI Field Operations Portal
        </p>

        {error && (
          <div
            role="alert"
            className="bg-red-50 text-red-700 p-3 rounded-lg mb-4"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="officer-email"
              className="block font-medium mb-2"
            >
              Officer Email
            </label>

            <input
              id="officer-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter officer email"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label
              htmlFor="officer-password"
              className="block font-medium mb-2"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="officer-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full border rounded-lg p-3 pr-12"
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
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login as Officer"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm space-y-2">
          <p>
            <Link to="/" className="text-amber-700">
              Back to Home
            </Link>
          </p>

          <p>
            <Link to="/login" className="text-amber-700">
              Citizen Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  AlertCircle,
  Building2,
  Eye,
  EyeOff,
  HardHat,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import {
  loginUser,
  saveSession,
  getDashboardPath,
} from "../services/authService";

const roles = [
  { id: "CITIZEN", label: "Citizen", icon: UserRound },
  { id: "MUNICIPAL_ADMIN", label: "Admin", icon: ShieldCheck },
  { id: "FIELD_OFFICER", label: "Field Officer", icon: HardHat },
];

function roleFromPath(pathname) {
  if (pathname.startsWith("/admin")) return "MUNICIPAL_ADMIN";
  if (pathname.startsWith("/officer")) return "FIELD_OFFICER";
  return "CITIZEN";
}

function CityArtwork() {
  return (
    <svg
      className="sc-city-art"
      viewBox="0 0 900 430"
      role="img"
      aria-label="Illustration of a clean modern city skyline"
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <linearGradient id="sc-building" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1685df" />
          <stop offset="1" stopColor="#0755a8" />
        </linearGradient>
        <linearGradient id="sc-road" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#91a9d1" />
          <stop offset="1" stopColor="#456b9f" />
        </linearGradient>
      </defs>
      <path d="M0 340 Q180 315 360 337 T900 320 V430 H0Z" fill="#c6e4fb" />
      <g fill="url(#sc-building)">
        <path d="M55 185h55v155H55z M68 155h29v30H68z" />
        <path d="M125 130h74v210h-74z M140 102h44v28h-44z" />
        <path d="M215 205h58v135h-58z" />
        <path d="M290 105h85v235h-85z M309 70h47v35h-47z" />
        <path d="M390 178h64v162h-64z" />
        <path d="M470 75h90v265h-90z M492 35h46v40h-46z" />
        <path d="M580 165h65v175h-65z" />
        <path d="M665 125h80v215h-80z M685 92h40v33h-40z" />
        <path d="M765 205h62v135h-62z" />
      </g>
      <g fill="#d8f0ff" opacity=".95">
        {Array.from({ length: 8 }, (_, i) => (
          <g key={`windows-${i}`}>
            {Array.from({ length: 3 }, (_, j) => (
              <rect
                key={`${i}-${j}`}
                x={64 + i * 88}
                y={145 + (i % 3) * 13 + j * 25}
                width="8"
                height="12"
                rx="1"
              />
            ))}
          </g>
        ))}
      </g>
      <g fill="#218b67">
        {[25, 165, 250, 360, 535, 700, 850].map((x, i) => (
          <g key={x}>
            <rect x={x + 10} y={320 - (i % 2) * 8} width="7" height="35" fill="#846b4d" />
            <circle cx={x + 13} cy={315 - (i % 2) * 8} r="19" />
            <circle cx={x + 2} cy={324 - (i % 2) * 8} r="13" fill="#2a9b6a" />
          </g>
        ))}
      </g>
      <path d="M0 370 Q350 340 900 365 V430 H0Z" fill="url(#sc-road)" />
      <path d="M0 371 Q350 341 900 366" fill="none" stroke="#f8fcff" strokeWidth="7" />
      <path d="M100 405 Q400 375 760 399" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="55 45" />
    </svg>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedRole, setSelectedRole] = useState(() => roleFromPath(location.pathname));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await loginUser(email.trim(), password);

      if (!response.token || !response.role) {
        throw new Error("Invalid login response from server.");
      }

      if (response.role !== selectedRole) {
        throw new Error(
          `This account is not registered as ${roles.find((role) => role.id === selectedRole)?.label}. Please select the correct portal.`
        );
      }

      saveSession(response);
      navigate(getDashboardPath(response.role), { replace: true });
    } catch (err) {
      const status = err.response?.status;

      if (status === 401) {
        setError("Invalid email or password.");
      } else if (status === 403) {
        setError("Access denied or account disabled.");
      } else if (err.code === "ERR_NETWORK") {
        setError("Cannot connect to the server. Please check that the backend is running.");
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
    <main className="sc-login-page">
      <div className="sc-sky-shape sc-sky-shape-one" />
      <div className="sc-sky-shape sc-sky-shape-two" />

      <section className="sc-login-layout">
        <div className="sc-brand-panel">
          <Link to="/" className="sc-brand" aria-label="SmartCity AI home">
            <span className="sc-brand-mark"><Building2 size={43} strokeWidth={1.8} /></span>
            <span className="sc-brand-name">Smart City <strong>AI</strong></span>
          </Link>
          <p className="sc-tagline">Smarter City <span>•</span> Better Tomorrow</p>
          <div className="sc-city-wrap"><CityArtwork /></div>
        </div>

        <section className="sc-login-card" aria-labelledby="login-heading">
          <h1 id="login-heading">Welcome Back!</h1>
          <p className="sc-login-subtitle">Login to continue</p>

          <div className="sc-role-tabs" role="group" aria-label="Choose login portal">
            {roles.map((role) => {
              const Icon = role.icon;
              const active = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  className={`sc-role-tab${active ? " is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedRole(role.id);
                    setError("");
                  }}
                >
                  <Icon size={18} />
                  <span>{role.label}</span>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="sc-login-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="sc-login-form">
            <label className="sc-input-wrap">
              <Mail size={22} aria-hidden="true" />
              <span className="sr-only">Email address</span>
              <input
                type="email"
                autoComplete="username"
                placeholder="Email or Username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="sc-input-wrap">
              <LockKeyhole size={22} aria-hidden="true" />
              <span className="sr-only">Password</span>
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                className="sc-password-toggle"
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={21} /> : <Eye size={21} />}
              </button>
            </label>

            <button className="sc-login-submit" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
              {!loading && <ArrowRight size={22} />}
            </button>
          </form>

          <div className="sc-register-row">
            <span>New User?</span>
            <Link to="/register">Register Here</Link>
          </div>
        </section>
      </section>
    </main>
  );
}

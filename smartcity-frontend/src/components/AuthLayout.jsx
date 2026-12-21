import { Link } from "react-router-dom";
import {
  Building2,
  Camera,
  ClipboardCheck,
  HardHat,
  ShieldCheck,
  UserRound,
  CheckCircle2,
} from "lucide-react";

const portals = [
  { label: "Citizen", path: "/login", icon: UserRound },
  { label: "Admin", path: "/admin/login", icon: ShieldCheck },
  { label: "Field Officer", path: "/officer/login", icon: HardHat },
];

export default function AuthLayout({ children, portal = "SmartCity Portal" }) {
  return (
    <main className="auth-page">
      <section className="auth-visual" aria-label="SmartCity AI introduction">
        <div className="auth-visual-glow auth-visual-glow-one" />
        <div className="auth-visual-glow auth-visual-glow-two" />

        <Link to="/" className="auth-brand">
          <span className="auth-brand-mark"><Building2 size={25} /></span>
          <span>SmartCity <b>AI</b></span>
        </Link>

        <div className="auth-visual-content">
          <span className="auth-kicker">A BETTER CITY STARTS HERE</span>
          <h1>Build a better city, <span>together.</span></h1>
          <p className="auth-visual-copy">
            One connected place to report civic issues, coordinate action and
            keep communities informed.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature">
              <span><Camera size={19} /></span>
              <div><strong>Report with clarity</strong><small>Share the issue and its location</small></div>
            </div>
            <div className="auth-feature">
              <span><ClipboardCheck size={19} /></span>
              <div><strong>Track every update</strong><small>Follow progress from report to review</small></div>
            </div>
            <div className="auth-feature">
              <span><CheckCircle2 size={19} /></span>
              <div><strong>Work toward resolution</strong><small>Keep citizens and city teams connected</small></div>
            </div>
          </div>
        </div>

        <div className="auth-city-art" aria-hidden="true">
          <div className="city-sun" />
          <div className="city-building city-building-a"><i /><i /><i /><i /></div>
          <div className="city-building city-building-b"><i /><i /><i /><i /><i /><i /></div>
          <div className="city-building city-building-c"><i /><i /><i /><i /></div>
          <div className="city-road"><span /></div>
        </div>
        <p className="auth-visual-foot">CONNECTED COMMUNITIES. RESPONSIVE CITY SERVICES.</p>
      </section>

      <section className="auth-main">
        <div className="auth-main-top">
          <span className="auth-mobile-brand"><Building2 size={20} /> SmartCity <b>AI</b></span>
          <span className="auth-secure"><ShieldCheck size={15} /> Secure access</span>
        </div>

        <div className="auth-content">
          <div className="auth-portal-label">{portal}</div>
          {children}
          <div className="auth-role-switch">
            <span>Access another portal</span>
            <nav aria-label="Choose portal">
              {portals.map(({ label, path, icon: Icon }) => (
                <Link key={path} to={path}><Icon size={15} /> {label}</Link>
              ))}
            </nav>
          </div>
        </div>

        <footer className="auth-footer">
          <span>© {new Date().getFullYear()} SmartCity AI</span>
          <span>Making civic services more connected</span>
        </footer>
      </section>
    </main>
  );
}

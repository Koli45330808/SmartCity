
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  Building2,
  Bell,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Bot,
  Users,
  MapPinned,
  BarChart3,
  History,
  ShieldCheck,
  HardHat,
  UserRound,
  Megaphone,
} from "lucide-react";

import { getCurrentUser, logoutUser } from "../services/authService";
import { getUnreadNotificationCount } from "../services/notificationService";
import FloatingChatbot from "./FloatingChatbot";

const NAV_BY_ROLE = {
  CITIZEN: {
    portalLabel: "Citizen Portal",
    badgeIcon: UserRound,
    accent: "from-blue-600 to-indigo-600",
    links: [
      { name: "Dashboard", icon: LayoutDashboard, path: "/citizen" },
      { name: "Report Complaint", icon: PlusCircle, path: "/citizen/report" },
      { name: "My Complaints", icon: ClipboardList, path: "/citizen/complaints" },
      { name: "AI Assistant", icon: Bot, path: "/citizen/assistant" },
      {
        name: "Notifications",
        icon: Bell,
        path: "/citizen/notifications",
        showBadge: true,
      },
    ],
  },

  MUNICIPAL_ADMIN: {
    portalLabel: "Municipal Admin",
    badgeIcon: ShieldCheck,
    accent: "from-violet-600 to-indigo-600",
    links: [
      { name: "Dashboard", icon: LayoutDashboard, path: "/admin" },
      {
        name: "Manage Complaints",
        icon: ClipboardList,
        path: "/admin/complaints",
      },
      { name: "Field Officers", icon: Users, path: "/admin/officers" },
      { name: "Wards & Departments", icon: MapPinned, path: "/admin/wards" },
      { name: "Analytics", icon: BarChart3, path: "/admin/analytics" },
      {
        name: "Announcements",
        icon: Megaphone,
        path: "/admin/announcements",
      },
    ],
  },

  FIELD_OFFICER: {
    portalLabel: "Field Officer",
    badgeIcon: HardHat,
    accent: "from-emerald-600 to-teal-600",
    links: [
      { name: "Dashboard", icon: LayoutDashboard, path: "/officer" },
      { name: "Assigned Jobs", icon: ClipboardList, path: "/officer/jobs" },
      { name: "Work History", icon: History, path: "/officer/history" },
    ],
  },
};

export default function PortalLayout({
  children,
  title,
  subtitle,
  headerActions,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const user = getCurrentUser();
  const role = user?.role || "CITIZEN";
  const config = NAV_BY_ROLE[role] || NAV_BY_ROLE.CITIZEN;
  const BadgeIcon = config.badgeIcon;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (role !== "CITIZEN") return;

    let active = true;

    const fetchUnread = async () => {
      try {
        const count = await getUnreadNotificationCount();

        if (active) {
          setUnreadCount(Number(count) || 0);
        }
      } catch {
        // Ignore notification polling errors.
      }
    };

    fetchUnread();

    const interval = setInterval(fetchUnread, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [role, location.pathname]);

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">

          {/* Brand and Role */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${config.accent} text-white shadow-sm`}
              >
                <Building2 className="h-5 w-5" />
              </div>

              <span className="text-base font-bold tracking-tight text-slate-900">
                SmartCity
              </span>
            </Link>

            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 sm:inline-flex">
              <BadgeIcon className="h-3.5 w-3.5 text-slate-600" />
              {config.portalLabel}
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {config.links.map((item) => {
              const Icon = item.icon;

              const isActive =
                location.pathname === item.path ||
                (item.path !== "/citizen" &&
                  item.path !== "/admin" &&
                  item.path !== "/officer" &&
                  location.pathname.startsWith(item.path));

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-sky-50 text-sky-700 font-semibold"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />

                  <span>{item.name}</span>

                  {item.showBadge && unreadCount > 0 && (
                    <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* User and Logout */}
          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-medium text-slate-600 md:inline">
              {user?.name || user?.email || "User"}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {config.links.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? "bg-sky-50 text-sky-700 font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.name}
                    </span>

                    {item.showBadge && unreadCount > 0 && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

        {/* Page Heading and Header Actions */}
        {(title || subtitle || headerActions) && (
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {title && (
                <h1 className="text-2xl font-bold text-slate-900">
                  {title}
                </h1>
              )}

              {subtitle && (
                <p className="mt-1 text-sm text-slate-500">
                  {subtitle}
                </p>
              )}
            </div>

            {headerActions && (
              <div className="flex flex-wrap items-center gap-2">
                {headerActions}
              </div>
            )}
          </div>
        )}

        {children}
      </main>

      {/* Citizen Chatbot */}
      {role === "CITIZEN" && <FloatingChatbot />}
    </div>
  );
}

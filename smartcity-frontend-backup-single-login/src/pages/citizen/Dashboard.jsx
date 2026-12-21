import { Link } from "react-router-dom";
import {
  Building2, LayoutDashboard, PlusCircle, ClipboardList,
  Bell, Bot, Settings, LogOut, Menu, MapPin, Clock,
  CheckCircle2, AlertTriangle, ArrowUpRight
} from "lucide-react";
import { useState } from "react";

const stats = [
  { title: "Total Complaints", value: "12", icon: ClipboardList, color: "bg-blue-100 text-blue-700" },
  { title: "Pending", value: "04", icon: Clock, color: "bg-amber-100 text-amber-700" },
  { title: "In Progress", value: "05", icon: AlertTriangle, color: "bg-purple-100 text-purple-700" },
  { title: "Resolved", value: "03", icon: CheckCircle2, color: "bg-emerald-100 text-emerald-700" },
];

const complaints = [
  { id: "SC-1001", title: "Damaged Road Near Market", category: "Road", location: "Ward 5, Main Road", date: "20 Oct 2026", status: "In Progress" },
  { id: "SC-1002", title: "Streetlight Not Working", category: "Streetlight", location: "Ward 3, Park Street", date: "19 Oct 2026", status: "Pending" },
  { id: "SC-1003", title: "Garbage Collection Delay", category: "Garbage", location: "Ward 7, Station Road", date: "18 Oct 2026", status: "Resolved" },
];

const links = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/citizen" },
  { name: "Report Complaint", icon: PlusCircle, path: "/citizen/report" },
  { name: "My Complaints", icon: ClipboardList, path: "/citizen/complaints" },
  { name: "AI Assistant", icon: Bot, path: "/citizen/assistant" },
  { name: "Notifications", icon: Bell, path: "/citizen/notifications" },
];

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-950 text-white transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <Link to="/" className="flex items-center gap-3 border-b border-slate-800 px-6 py-6">
          <div className="rounded-xl bg-blue-600 p-2"><Building2 size={24} /></div>
          <span className="text-xl font-bold">SmartCity <span className="text-blue-400">AI</span></span>
        </Link>

        <div className="px-5 py-6">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">Citizen Portal</p>
          <nav className="space-y-2">
            {links.map(({ name, icon: Icon, path }) => (
              <Link
                key={name}
                to={path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${path === "/citizen" ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800"}`}
              >
                <Icon size={19} /> {name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 p-5">
          <Link to="/login" className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-300 hover:bg-slate-800">
            <LogOut size={19} /> Logout
          </Link>
        </div>
      </aside>

      <div className="lg:ml-64">
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-9">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden" aria-label="Open menu">
              <Menu size={25} />
            </button>
            <div>
              <h1 className="text-xl font-bold md:text-2xl">Citizen Dashboard</h1>
              <p className="text-xs text-slate-500">Welcome to SmartCity AI</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Bell size={21} className="text-slate-500" />
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">C</div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-8 p-5 md:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">Welcome back, Citizen!</h2>
              <p className="mt-2 text-slate-500">Here is an overview of your civic complaints.</p>
            </div>
            <Link to="/citizen/report" className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white">
              <PlusCircle size={19} /> Report New Issue
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ title, value, icon: Icon, color }) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className={`mb-5 inline-flex rounded-xl p-3 ${color}`}><Icon size={24} /></div>
                <p className="text-sm font-medium text-slate-500">{title}</p>
                <p className="mt-2 text-3xl font-bold">{value}</p>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
              <div>
                <h3 className="text-xl font-bold">Recent Complaints</h3>
                <p className="mt-1 text-sm text-slate-500">Track your latest reported issues.</p>
              </div>
              <Link to="/citizen/complaints" className="flex items-center gap-1 text-sm font-semibold text-blue-700">
                View All <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    {["Complaint ID", "Issue", "Location", "Date", "Status"].map((h) => (
                      <th key={h} className="px-6 py-4 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((item) => (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="px-6 py-5 font-semibold text-blue-700">{item.id}</td>
                      <td className="px-6 py-5">
                        <p className="font-semibold">{item.title}</p>
                        <p className="text-xs text-slate-500">{item.category}</p>
                      </td>
                      <td className="px-6 py-5 text-slate-600">
                        <span className="flex items-center gap-1"><MapPin size={14} /> {item.location}</span>
                      </td>
                      <td className="px-6 py-5 text-slate-600">{item.date}</td>
                      <td className="px-6 py-5">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status === "Resolved" ? "bg-emerald-100 text-emerald-700" :
                          item.status === "Pending" ? "bg-amber-100 text-amber-700" :
                          "bg-purple-100 text-purple-700"
                        }`}>{item.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Link to="/citizen/report" className="rounded-2xl bg-blue-700 p-7 text-white">
              <PlusCircle size={30} />
              <h3 className="mt-4 text-xl font-bold">Report a New Complaint</h3>
              <p className="mt-2 text-blue-100">Found a civic problem? Let your municipality know.</p>
            </Link>
            <Link to="/citizen/assistant" className="rounded-2xl bg-slate-900 p-7 text-white">
              <Bot size={30} />
              <h3 className="mt-4 text-xl font-bold">Ask SmartCity AI</h3>
              <p className="mt-2 text-slate-300">Get guidance about complaints and civic services.</p>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
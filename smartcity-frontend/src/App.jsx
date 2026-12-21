
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// ========================================
// PUBLIC PAGES
// ========================================

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

// ========================================
// CITIZEN PAGES
// ========================================

import Dashboard from "./pages/citizen/Dashboard";
import ReportComplaint from "./pages/citizen/ReportComplaint";
import MyComplaints from "./pages/citizen/MyComplaints";
import ComplaintDetails from "./pages/citizen/ComplaintDetails";
import AIAssistant from "./pages/citizen/AIAssistant";
import Notifications from "./pages/citizen/Notifications";

// ========================================
// MUNICIPAL ADMIN PAGES
// ========================================

import AdminDashboard from "./pages/admin/Dashboard";
import ManageComplaints from "./pages/admin/ManageComplaints";
import FieldOfficers from "./pages/admin/FieldOfficers";
import OfficerRegister from "./pages/admin/OfficerRegister";
import WardsDepartments from "./pages/admin/WardsDepartments";
import Analytics from "./pages/admin/Analytics";
import Announcements from "./pages/admin/Announcements";

// ========================================
// FIELD OFFICER PAGES
// ========================================

import OfficerDashboard from "./pages/officer/Dashboard";
import AssignedJobs from "./pages/officer/AssignedJobs";
import JobDetails from "./pages/officer/JobDetails";
import WorkHistory from "./pages/officer/WorkHistory";

// ========================================
// ROUTE SECURITY
// ========================================

import ProtectedRoute from "./components/ProtectedRoute";

// ========================================
// MAIN APPLICATION
// ========================================

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================================= */}
        {/* PUBLIC ROUTES */}
        {/* ================================= */}

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/admin/login" element={<Login />} />

        <Route path="/officer/login" element={<Login />} />


        {/* ================================= */}
        {/* CITIZEN PROTECTED ROUTES */}
        {/* ================================= */}

        <Route
          element={
            <ProtectedRoute allowedRoles={["CITIZEN"]} />
          }
        >

          <Route
            path="/citizen"
            element={<Dashboard />}
          />

          <Route
            path="/citizen/report"
            element={<ReportComplaint />}
          />

          <Route
            path="/citizen/complaints"
            element={<MyComplaints />}
          />

          <Route
            path="/citizen/complaints/:id"
            element={<ComplaintDetails />}
          />

          <Route
            path="/citizen/assistant"
            element={<AIAssistant />}
          />

          <Route
            path="/citizen/notifications"
            element={<Notifications />}
          />

        </Route>


        {/* ================================= */}
        {/* MUNICIPAL ADMIN PROTECTED ROUTES */}
        {/* ================================= */}

        <Route
          element={
            <ProtectedRoute allowedRoles={["MUNICIPAL_ADMIN"]} />
          }
        >

          <Route
            path="/admin"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/complaints"
            element={<ManageComplaints />}
          />

          <Route
            path="/admin/officers"
            element={<FieldOfficers />}
          />

          <Route
            path="/admin/officers/register"
            element={<OfficerRegister />}
          />

          <Route
            path="/admin/wards"
            element={<WardsDepartments />}
          />

          <Route
            path="/admin/analytics"
            element={<Analytics />}
          />

          {/* CITY ANNOUNCEMENTS */}

          <Route
            path="/admin/announcements"
            element={<Announcements />}
          />

        </Route>


        {/* ================================= */}
        {/* FIELD OFFICER PROTECTED ROUTES */}
        {/* ================================= */}

        <Route
          element={
            <ProtectedRoute allowedRoles={["FIELD_OFFICER"]} />
          }
        >

          <Route
            path="/officer"
            element={<OfficerDashboard />}
          />

          <Route
            path="/officer/jobs"
            element={<AssignedJobs />}
          />

          <Route
            path="/officer/jobs/:id"
            element={<JobDetails />}
          />

          <Route
            path="/officer/history"
            element={<WorkHistory />}
          />

        </Route>


        {/* ================================= */}
        {/* UNKNOWN ROUTES */}
        {/* ================================= */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}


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
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/Dashboard";
import ManageComplaints from "./pages/admin/ManageComplaints";
import FieldOfficers from "./pages/admin/FieldOfficers";
import OfficerRegister from "./pages/admin/OfficerRegister";
import WardsDepartments from "./pages/admin/WardsDepartments";

// ========================================
// FIELD OFFICER PAGES
// ========================================
import OfficerLogin from "./pages/officer/OfficerLogin";
import OfficerDashboard from "./pages/officer/Dashboard";
import AssignedJobs from "./pages/officer/AssignedJobs";
import JobDetails from "./pages/officer/JobDetails";
import WorkHistory from "./pages/officer/WorkHistory";

// ========================================
// ROUTE SECURITY
// ========================================
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================================= */}
        {/* PUBLIC ROUTES */}
        {/* ================================= */}

        {/* Homepage */}
        <Route
          path="/"
          element={<Home />}
        />

        {/* Citizen Login */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Citizen Registration */}
        <Route
          path="/register"
          element={<Register />}
        />

        {/* Municipal Admin Login */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* Field Officer Login */}
        <Route
          path="/officer/login"
          element={<OfficerLogin />}
        />

        {/* ================================= */}
        {/* CITIZEN PROTECTED ROUTES */}
        {/* ================================= */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["CITIZEN"]}
            />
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
            <ProtectedRoute
              allowedRoles={["MUNICIPAL_ADMIN"]}
            />
          }
        >
          {/* Admin Dashboard */}
          <Route
            path="/admin"
            element={<AdminDashboard />}
          />

          {/* Manage Citizen Complaints */}
          <Route
            path="/admin/complaints"
            element={<ManageComplaints />}
          />

          {/* View All Field Officers */}
          <Route
            path="/admin/officers"
            element={<FieldOfficers />}
          />

          {/* Register Field Officer */}
          <Route
            path="/admin/officers/register"
            element={<OfficerRegister />}
          />

          {/* Wards and Departments */}
          <Route
            path="/admin/wards"
            element={<WardsDepartments />}
          />
        </Route>

        {/* ================================= */}
        {/* FIELD OFFICER PROTECTED ROUTES */}
        {/* ================================= */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["FIELD_OFFICER"]}
            />
          }
        >
          {/* Officer Dashboard */}
          <Route
            path="/officer"
            element={<OfficerDashboard />}
          />

          {/* Assigned Complaints */}
          <Route
            path="/officer/jobs"
            element={<AssignedJobs />}
          />

          {/* Complaint Details */}
          <Route
            path="/officer/jobs/:id"
            element={<JobDetails />}
          />

          {/* Completed Work History */}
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


import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  Dumbbell,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";

import SuperAdminLayout from "./layouts/SuperAdminLayout";
import BranchManagerLayout from "./layouts/BranchManagerLayout";
import ReceptionistLayout from "./layouts/ReceptionistLayout";
import TrainerLayout from "./layouts/TrainerLayout";
import MemberLayout from "./layouts/MemberLayout";

import SuperAdminDashboard from "./pages/superadmin/SuperAdminDashboard";
import Branches from "./pages/superadmin/Branches";
import Members from "./pages/superadmin/Members";
import Staff from "./pages/superadmin/Staff";
import Plans from "./pages/superadmin/Plans";
import Subscriptions from "./pages/superadmin/Subscriptions";
import Reports from "./pages/superadmin/Reports";
import Settings from "./pages/superadmin/Settings";
import AuditLogs from "./pages/superadmin/AuditLogs";
import Payments from "./pages/superadmin/Payments";
import Attendance from "./pages/superadmin/Attendance";
import BranchTransfers from "./pages/superadmin/BranchTransfers";
import NotificationsPage from "./pages/shared/NotificationsPage";
import ProfileSettingsPage from "./pages/shared/ProfileSettingsPage";
import OperationsDashboard from "./pages/shared/OperationsDashboard";

import BranchManagerDashboard from "./pages/branchmanager/BranchManagerDashboard";
import BranchManagerMembers from "./pages/branchmanager/BranchManagerMembers";
import BranchManagerStaff from "./pages/branchmanager/BranchManagerStaff";
import BranchProfile from "./pages/branchmanager/BranchProfile";
import {
  MemberAttendance,
  MemberBranch,
  MemberDashboard,
  MemberMembership,
  MemberPayments,
  MemberProfile,
} from "./pages/member/MemberPages";


import "./App.css";

const dashboardPaths = {
  super_admin: "/super-admin",
  branch_manager: "/branch-manager",
  receptionist: "/receptionist",
  trainer: "/trainer",
  member: "/member",
};

// LOGIN PAGE
const LoginPage = () => {
  const navigate = useNavigate();
  const { user, login, loading } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && dashboardPaths[user.role]) {
      navigate(dashboardPaths[user.role], { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setSubmitting(true);

    try {
      const loggedInUser = await login(email.trim(), password);

      const destination = dashboardPaths[loggedInUser.role];

      if (!destination) {
        setMessage("Your account role is not supported.");
        return;
      }

      navigate(destination, { replace: true });
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to sign in. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="login-page">
        <p>Checking your session...</p>
      </main>
    );
  }

  return (
    <main className="login-page">
      <section className="login-container">

        {/* Brand Section */}
        <div className="brand-section">
          <div className="brand-logo">
            <div className="logo-icon">
              <Dumbbell size={27} />
            </div>

            <div>
              <h2>GVS FITNESS</h2>
              <span>CLUB MANAGEMENT</span>
            </div>
          </div>

          <div className="brand-content">
            <span className="brand-tag">
              FITNESS • DISCIPLINE • GROWTH
            </span>

            <h1>
              Stronger
              <br />
              Together.
            </h1>

            <p>
              One platform to manage your fitness journey,
              memberships and gym operations.
            </p>

            <div className="brand-divider" />

            <div className="brand-footer">
              <ShieldCheck size={19} />
              <span>Secure Gym Management Platform</span>
            </div>
          </div>

          <div className="brand-decoration decoration-one" />
          <div className="brand-decoration decoration-two" />
        </div>

        {/* Login Form */}
        <div className="form-section">
          <div className="form-top">
            <span>WELCOME BACK</span>

            <div className="status-indicator">
              <span />
              GVS Management Portal
            </div>
          </div>

          <div className="form-heading">
            <h2>Sign in to your account</h2>
            <p>
              Enter your credentials to access your dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>

              <input
                id="email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="remember-option">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign In"}
              {!submitting && <ArrowRight size={19} />}
            </button>

            {message && (
              <p className="form-message" role="alert">
                {message}
              </p>
            )}
          </form>

          <div className="form-bottom">
            <p>
              Need assistance? Contact your gym administrator.
            </p>

            <span>
              © 2026 GVS Fitness Club. All rights reserved.
            </span>
          </div>
        </div>

      </section>
    </main>
  );
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />

      <Route
        path="/super-admin"
        element={
          <ProtectedRoute allowedRoles={["super_admin"]}>
            <SuperAdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<SuperAdminDashboard />} />
        <Route path="branches" element={<Branches />} />
        <Route path="members" element={<Members />} />
        <Route path="staff" element={<Staff />} />
        <Route path="plans" element={<Plans />} />
        <Route path="subscriptions" element={<Subscriptions />} />
        <Route path="payments" element={<Payments />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="branch-transfers" element={<BranchTransfers />} />
        <Route path="reports" element={<Reports />} />
        <Route path="audit-logs" element={<AuditLogs />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route
        path="/branch-manager"
        element={
          <ProtectedRoute allowedRoles={["branch_manager"]}>
            <BranchManagerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<BranchManagerDashboard />} />
        <Route path="branch" element={<BranchProfile />} />
        <Route path="members" element={<BranchManagerMembers />} />
        <Route path="staff" element={<BranchManagerStaff />} />
        <Route path="plans" element={<Plans />} />
        <Route path="subscriptions" element={<Subscriptions />} />
        <Route path="payments" element={<Payments />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="reports" element={<Reports />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<ProfileSettingsPage />} />
      </Route>

      <Route
        path="/receptionist"
        element={
          <ProtectedRoute allowedRoles={["receptionist"]}>
            <ReceptionistLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OperationsDashboard audience="receptionist" />} />
        <Route path="members" element={<Members />} />
        <Route path="plans" element={<Plans />} />
        <Route path="subscriptions" element={<Subscriptions />} />
        <Route path="payments" element={<Payments />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<ProfileSettingsPage />} />
      </Route>

      <Route
        path="/trainer"
        element={
          <ProtectedRoute allowedRoles={["trainer"]}>
            <TrainerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OperationsDashboard audience="trainer" />} />
        <Route path="members" element={<Members />} />
        <Route path="subscriptions" element={<Subscriptions />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<ProfileSettingsPage />} />
      </Route>

      <Route
        path="/member"
        element={
          <ProtectedRoute allowedRoles={["member"]}>
            <MemberLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<MemberDashboard />} />
        <Route path="profile" element={<MemberProfile />} />
        <Route path="membership" element={<MemberMembership />} />
        <Route path="payments" element={<MemberPayments />} />
        <Route path="attendance" element={<MemberAttendance />} />
        <Route path="branch" element={<MemberBranch />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<ProfileSettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

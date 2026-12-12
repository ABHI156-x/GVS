
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const dashboardPaths = {
  super_admin: "/super-admin",
  branch_manager: "/branch-manager",
  receptionist: "/receptionist",
  trainer: "/trainer",
  member: "/member",
};

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  // Wait until the saved login session is checked.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-[#76513F]">Loading your account...</p>
      </div>
    );
  }

  // Redirect users who are not logged in.
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Redirect users who do not have permission.
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={dashboardPaths[user.role] || "/"}
        replace
      />
    );
  }

  return children;
};

export default ProtectedRoute;

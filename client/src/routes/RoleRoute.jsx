
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const dashboardPaths = {
  super_admin: "/super-admin",
  branch_manager: "/branch-manager",
  receptionist: "/receptionist",
  trainer: "/trainer",
  member: "/member",
};

const RoleRoute = ({ allowedRoles, children }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={dashboardPaths[user.role] || "/"}
        replace
      />
    );
  }

  return children;
};

export default RoleRoute;

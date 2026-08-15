import { Navigate, useLocation } from "react-router";
import { useAuth } from "@/contexts/AuthContext";
import { getHomePath } from "@/lib/roles";

/**
 * Requires a logged-in user. Optionally restricts to one or more roles.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {string[]} [props.roles] - If set, user.role must be in this list
 */
export const ProtectedRoute = ({ children, roles }) => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles?.length && !roles.includes(user.role)) {
    return <Navigate to={getHomePath(user.role)} replace />;
  }

  return children;
};

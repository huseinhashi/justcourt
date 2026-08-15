import { Navigate } from "react-router";
import { useAuth } from "@/contexts/AuthContext";
import { getHomePath } from "@/lib/roles";

/**
 * For login/register only — sends already-authenticated users to their home.
 */
export const PublicRoute = ({ children }) => {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={getHomePath(user.role)} replace />;
  }

  return children;
};

import { Link, Navigate } from "react-router";
import { useAuth } from "@/contexts/AuthContext";
import { getHomePath } from "@/lib/roles";

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={getHomePath(user.role)} replace />;
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 text-center">
      <div className="max-w-lg space-y-3">
        <p className="text-sm text-muted-foreground">Digital Court & Legal Service Platform</p>
        <h1 className="text-3xl font-semibold tracking-tight">Court portal</h1>
        <p className="text-sm text-muted-foreground">
          Sign in for court staff, judges, and administrators. Citizens, lawyers, and police use
          the mobile app.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Link
          to="/login"
          className="inline-flex h-8 items-center justify-center bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/80"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}

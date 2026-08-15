import { useNavigate } from "react-router";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

/** Shown when a mobile-app role signs in on the web portal. */
export default function UseMobileAppPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const backToLogin = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-[var(--paper)] px-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold)]">
        Digital Court
      </p>
      <h1 className="mt-3 font-heading text-3xl text-[var(--navy)]">
        Use the mobile app
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        Citizen, lawyer, and police accounts use the Digital Court mobile app.
        This website is for court staff, judges, and administrators.
      </p>
      <Button className="mt-8" onClick={backToLogin}>
        Back to login
      </Button>
    </div>
  );
}

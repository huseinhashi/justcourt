import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useApiRequest } from "@/hooks/useApiRequest";
import { formatRole } from "@/lib/roles";
import { PageHeader } from "@/components/PageChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/ErrorComponents";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { request, isLoading } = useApiRequest();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.full_name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    try {
      await request(
        {
          method: "PUT",
          url: "/users/me",
          data: {
            full_name: form.full_name,
            email: form.email,
            phone: form.phone || undefined,
          },
        },
        {
          successMessage: "Profile updated",
          onSuccess: async () => {
            await refreshUser();
          },
          onError: setErrors,
        }
      );
    } catch {
      // handled by hook
    }
  };

  return (
    <div>
      <PageHeader title="Profile" description="Your account details" />

      <div className="mb-6 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
        <p>
          Role: <span className="capitalize text-foreground">{formatRole(user?.role)}</span>
        </p>
        {user?.court_name && <p>Court: {user.court_name}</p>}
        {!user?.court_name && user?.court_id != null && (
          <p>Court ID: {user.court_id}</p>
        )}
      </div>

      <form onSubmit={onSubmit} className="max-w-md space-y-4">
        <FormError error={errors.general} />
        <div className="space-y-2">
          <Label htmlFor="full_name">Full name</Label>
          <Input
            id="full_name"
            value={form.full_name}
            onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
          />
          <FormError error={errors.full_name} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          />
          <FormError error={errors.email} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
          />
        </div>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Saving..." : "Save changes"}
        </Button>
      </form>
    </div>
  );
}

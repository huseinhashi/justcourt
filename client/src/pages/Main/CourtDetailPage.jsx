import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader } from "@/components/PageChrome";
import { RowActions } from "@/components/RowActions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { FormError } from "@/components/ErrorComponents";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const emptyAdmin = {
  id: null,
  full_name: "",
  email: "",
  password: "",
  phone: "",
};

export default function CourtDetailPage() {
  const { id } = useParams();
  const { request, isLoading } = useApiRequest();
  const [court, setCourt] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(emptyAdmin);
  const [isOpen, setIsOpen] = useState(false);

  const load = async () => {
    try {
      const data = await request({ method: "GET", url: `/courts/${id}` });
      setCourt(data.data);
    } catch {
      setCourt(null);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const admins = (court?.Users || court?.users || []).filter(
    (u) => u.role === "court_admin" || !u.role
  );

  const openAdd = () => {
    setErrors({});
    setForm(emptyAdmin);
    setIsOpen(true);
  };

  const openEdit = (a) => {
    setErrors({});
    setForm({
      id: a.id,
      full_name: a.full_name || "",
      email: a.email || "",
      password: "",
      phone: a.phone || "",
    });
    setIsOpen(true);
  };

  const saveAdmin = async (e) => {
    e.preventDefault();
    setErrors({});
    const isEdit = Boolean(form.id);
    try {
      await request(
        {
          method: isEdit ? "PUT" : "POST",
          url: isEdit ? `/courts/${id}/admins/${form.id}` : `/courts/${id}/admins`,
          data: {
            full_name: form.full_name,
            email: form.email,
            phone: form.phone || undefined,
            ...(isEdit
              ? form.password
                ? { password: form.password }
                : {}
              : { password: form.password }),
          },
        },
        {
          successMessage: isEdit ? "Administrator updated" : "Administrator created",
          onSuccess: () => {
            setIsOpen(false);
            setForm(emptyAdmin);
            load();
          },
          onError: setErrors,
        }
      );
    } catch {
      // handled
    }
  };

  const toggleAdmin = async (a) => {
    const next = !a.is_active;
    try {
      await request(
        {
          method: "PUT",
          url: `/courts/${id}/admins/${a.id}/status`,
          data: { is_active: next },
        },
        {
          successMessage: next ? "Administrator activated" : "Administrator deactivated",
          onSuccess: load,
        }
      );
    } catch {
      // handled
    }
  };

  if (!court && isLoading) {
    return <p className="text-sm text-muted-foreground">Loading court...</p>;
  }

  if (!court) {
    return (
      <div>
        <PageHeader title="Court not found" />
        <Button variant="outline" render={<Link to="/courts" />}>
          Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={court.name}
        description={`${court.location} · ${court.type}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">
              {court.is_active === false ? "Inactive" : "Active"}
            </Badge>
            <Button variant="outline" render={<Link to="/courts" />}>
              Back
            </Button>
            <Button onClick={openAdd}>+ Add admin</Button>
          </div>
        }
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {admins.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No administrators for this court.
                </td>
              </tr>
            ) : (
              admins.map((a) => (
                <tr key={a.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{a.full_name}</td>
                  <td className="px-4 py-3">{a.email}</td>
                  <td className="px-4 py-3">{a.phone || "—"}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">
                      {a.is_active === false ? "Inactive" : "Active"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <RowActions
                      items={[
                        { label: "Edit", onClick: () => openEdit(a) },
                        { separator: true },
                        {
                          label: a.is_active === false ? "Activate" : "Deactivate",
                          variant: a.is_active === false ? "default" : "destructive",
                          onClick: () => toggleAdmin(a),
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) setErrors({});
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit administrator" : "Add administrator"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveAdmin} className="space-y-4">
            <FormError error={errors.general} />
            <div className="space-y-2">
              <Label>Full name</Label>
              <Input
                value={form.full_name}
                onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                required
              />
              <FormError error={errors.full_name} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
              <FormError error={errors.email} />
            </div>
            <div className="space-y-2">
              <Label>{form.id ? "New password (optional)" : "Password"}</Label>
              <Input
                type="password"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                required={!form.id}
                minLength={form.password ? 6 : undefined}
              />
              <FormError error={errors.password} />
            </div>
            <div className="space-y-2">
              <Label>Phone (optional)</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

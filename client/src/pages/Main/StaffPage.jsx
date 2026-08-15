import { useEffect, useState } from "react";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader } from "@/components/PageChrome";
import { EnumField } from "@/components/EnumField";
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
import { STAFF_ROLES } from "@/lib/enums";

const emptyForm = {
  id: null,
  full_name: "",
  email: "",
  password: "",
  phone: "",
  role: "court_staff",
};

export default function StaffPage() {
  const { request, isLoading } = useApiRequest();
  const [staff, setStaff] = useState([]);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(emptyForm);
  const [isOpen, setIsOpen] = useState(false);

  const load = async () => {
    try {
      const data = await request({ method: "GET", url: "/users/staff" });
      setStaff(data.data || []);
    } catch {
      // handled
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setErrors({});
    setForm(emptyForm);
    setIsOpen(true);
  };

  const openEdit = (user) => {
    setErrors({});
    setForm({
      id: user.id,
      full_name: user.full_name || "",
      email: user.email || "",
      password: "",
      phone: user.phone || "",
      role: user.role || "court_staff",
    });
    setIsOpen(true);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    const isEdit = Boolean(form.id);
    try {
      await request(
        {
          method: isEdit ? "PUT" : "POST",
          url: isEdit ? `/users/staff/${form.id}` : "/users/staff",
          data: {
            full_name: form.full_name,
            email: form.email,
            phone: form.phone || undefined,
            role: form.role,
            ...(isEdit
              ? form.password
                ? { password: form.password }
                : {}
              : { password: form.password }),
          },
        },
        {
          successMessage: isEdit ? "Account updated" : "Account created",
          onSuccess: () => {
            setIsOpen(false);
            setForm(emptyForm);
            load();
          },
          onError: setErrors,
        }
      );
    } catch {
      // handled
    }
  };

  const toggleStatus = async (user) => {
    const next = !user.is_active;
    try {
      await request(
        {
          method: "PUT",
          url: `/users/staff/${user.id}/status`,
          data: { is_active: next },
        },
        {
          successMessage: next ? "Account activated" : "Account deactivated",
          onSuccess: load,
        }
      );
    } catch {
      // handled
    }
  };

  return (
    <div>
      <PageHeader
        title="Staff & judges"
        description="Accounts at your court"
        actions={<Button onClick={openAdd}>+ Add staff or judge</Button>}
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {staff.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  {isLoading ? "Loading..." : "No staff yet."}
                </td>
              </tr>
            ) : (
              staff.map((u) => (
                <tr key={u.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{u.full_name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize">
                      {u.role.replaceAll("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">
                      {u.is_active === false ? "Inactive" : "Active"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <RowActions
                      items={[
                        { label: "Edit", onClick: () => openEdit(u) },
                        { separator: true },
                        {
                          label: u.is_active === false ? "Activate" : "Deactivate",
                          variant: u.is_active === false ? "default" : "destructive",
                          onClick: () => toggleStatus(u),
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
            <DialogTitle>
              {form.id ? "Edit staff or judge" : "Add staff or judge"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-4">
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
            <EnumField
              id="staff-role"
              label="Role"
              options={STAFF_ROLES}
              value={form.role}
              onChange={(role) => setForm((p) => ({ ...p, role }))}
              required
              error={errors.role}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Saving..." : form.id ? "Save" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

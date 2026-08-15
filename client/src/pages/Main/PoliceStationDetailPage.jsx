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

const emptyOfficer = {
  id: null,
  full_name: "",
  email: "",
  password: "",
  phone: "",
};

export default function PoliceStationDetailPage() {
  const { id } = useParams();
  const { request, isLoading } = useApiRequest();
  const [station, setStation] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(emptyOfficer);
  const [isOpen, setIsOpen] = useState(false);

  const load = async () => {
    try {
      const data = await request({ method: "GET", url: `/police-stations/${id}` });
      setStation(data.data);
    } catch {
      setStation(null);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const officers = (station?.Users || station?.users || []).filter(
    (u) => u.role === "police" || !u.role
  );

  const openAdd = () => {
    setErrors({});
    setForm(emptyOfficer);
    setIsOpen(true);
  };

  const openEdit = (o) => {
    setErrors({});
    setForm({
      id: o.id,
      full_name: o.full_name || "",
      email: o.email || "",
      password: "",
      phone: o.phone || "",
    });
    setIsOpen(true);
  };

  const saveOfficer = async (e) => {
    e.preventDefault();
    setErrors({});
    const isEdit = Boolean(form.id);
    try {
      await request(
        {
          method: isEdit ? "PUT" : "POST",
          url: isEdit ? `/police-stations/officers/${form.id}` : "/police-stations/officers",
          data: {
            full_name: form.full_name,
            email: form.email,
            phone: form.phone || undefined,
            ...(isEdit
              ? form.password
                ? { password: form.password }
                : {}
              : { password: form.password, station_id: Number(id) }),
          },
        },
        {
          successMessage: isEdit ? "Officer updated" : "Officer created",
          onSuccess: () => {
            setIsOpen(false);
            setForm(emptyOfficer);
            load();
          },
          onError: setErrors,
        }
      );
    } catch {
      // handled
    }
  };

  const toggleOfficer = async (o) => {
    const next = !o.is_active;
    try {
      await request(
        {
          method: "PUT",
          url: `/police-stations/officers/${o.id}/status`,
          data: { is_active: next },
        },
        {
          successMessage: next ? "Officer activated" : "Officer deactivated",
          onSuccess: load,
        }
      );
    } catch {
      // handled
    }
  };

  if (!station && isLoading) {
    return <p className="text-sm text-muted-foreground">Loading station...</p>;
  }

  if (!station) {
    return (
      <div>
        <PageHeader title="Station not found" />
        <Button variant="outline" render={<Link to="/police-stations" />}>
          Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={station.name}
        description={`Court: ${station.Court?.name || station.court_id}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">
              {station.is_active === false ? "Inactive" : "Active"}
            </Badge>
            <Button variant="outline" render={<Link to="/police-stations" />}>
              Back
            </Button>
            <Button onClick={openAdd}>+ Add officer</Button>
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
            {officers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No officers at this station.
                </td>
              </tr>
            ) : (
              officers.map((o) => (
                <tr key={o.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{o.full_name}</td>
                  <td className="px-4 py-3">{o.email}</td>
                  <td className="px-4 py-3">{o.phone || "—"}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">
                      {o.is_active === false ? "Inactive" : "Active"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <RowActions
                      items={[
                        { label: "Edit", onClick: () => openEdit(o) },
                        { separator: true },
                        {
                          label: o.is_active === false ? "Activate" : "Deactivate",
                          variant: o.is_active === false ? "default" : "destructive",
                          onClick: () => toggleOfficer(o),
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
            <DialogTitle>{form.id ? "Edit officer" : "Add officer"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveOfficer} className="space-y-4">
            <FormError error={errors.general} />
            <div className="space-y-2">
              <Label>Full name</Label>
              <Input
                value={form.full_name}
                onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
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

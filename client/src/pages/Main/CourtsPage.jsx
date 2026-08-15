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
import { COURT_LOCATIONS, COURT_TYPES } from "@/lib/enums";

const emptyCourtForm = {
  id: null,
  name: "",
  location: "",
  type: "",
};

export default function CourtsPage() {
  const { request, isLoading } = useApiRequest();
  const [courts, setCourts] = useState([]);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(emptyCourtForm);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const load = async () => {
    try {
      const c = await request({ method: "GET", url: "/courts?all=1" });
      setCourts(c.data || []);
    } catch {
      // handled
    }
  };

  useEffect(() => {
    load();
  }, []);

  const adminNames = (court) => {
    const linked = court.Users || court.users || [];
    if (!linked.length) return "—";
    return linked.map((u) => u.full_name).join(", ");
  };

  const openAdd = () => {
    setErrors({});
    setForm(emptyCourtForm);
    setIsFormOpen(true);
  };

  const openEdit = (court) => {
    setErrors({});
    setForm({
      id: court.id,
      name: court.name || "",
      location: court.location || "",
      type: court.type || "",
    });
    setIsFormOpen(true);
  };

  const saveCourt = async (e) => {
    e.preventDefault();
    setErrors({});
    try {
      await request(
        {
          method: "POST",
          url: "/courts/save",
          data: {
            ...(form.id ? { id: form.id } : {}),
            name: form.name,
            location: form.location,
            type: form.type,
          },
        },
        {
          successMessage: form.id ? "Court updated" : "Court saved",
          onSuccess: () => {
            setIsFormOpen(false);
            setForm(emptyCourtForm);
            load();
          },
          onError: setErrors,
        }
      );
    } catch {
      // handled
    }
  };

  const toggleStatus = async (court) => {
    const next = !court.is_active;
    try {
      await request(
        {
          method: "PUT",
          url: `/courts/${court.id}/status`,
          data: { is_active: next },
        },
        {
          successMessage: next ? "Court activated" : "Court deactivated",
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
        title="Courts"
        description="Manage courts; open a court to manage administrators"
        actions={<Button onClick={openAdd}>+ Add Court</Button>}
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Location</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Admins</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {courts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  {isLoading ? "Loading..." : "No courts yet. Add one to get started."}
                </td>
              </tr>
            ) : (
              courts.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3">{c.location}</td>
                  <td className="px-4 py-3">{c.type}</td>
                  <td className="px-4 py-3">{adminNames(c)}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">{c.is_active === false ? "Inactive" : "Active"}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <RowActions
                      items={[
                        { label: "View", to: `/courts/${c.id}` },
                        { label: "Edit", onClick: () => openEdit(c) },
                        { separator: true },
                        {
                          label: c.is_active === false ? "Activate" : "Deactivate",
                          variant: c.is_active === false ? "default" : "destructive",
                          onClick: () => toggleStatus(c),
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
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setErrors({});
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit Court" : "Add Court"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveCourt} className="space-y-4">
            <FormError error={errors.general} />
            <div className="space-y-2">
              <Label htmlFor="court-name">Name</Label>
              <Input
                id="court-name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Mogadishu Regional Court"
                required
              />
              <FormError error={errors.name} />
            </div>
            <EnumField
              id="court-location"
              label="Location"
              options={COURT_LOCATIONS}
              value={form.location}
              onChange={(location) => setForm((p) => ({ ...p, location }))}
              required
              error={errors.location}
            />
            <EnumField
              id="court-type"
              label="Type"
              options={COURT_TYPES}
              value={form.type}
              onChange={(type) => setForm((p) => ({ ...p, type }))}
              required
              error={errors.type}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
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

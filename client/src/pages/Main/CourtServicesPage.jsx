import { useEffect, useState } from "react";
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

const emptyForm = {
  id: null,
  name: "",
  description: "",
  price: "10",
  duration_min: "60",
};

export default function CourtServicesPage() {
  const { request, isLoading } = useApiRequest();
  const [items, setItems] = useState([]);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(emptyForm);
  const [isOpen, setIsOpen] = useState(false);

  const load = async () => {
    try {
      const data = await request({ method: "GET", url: "/court-services" });
      setItems(data.data || []);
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

  const openEdit = (row) => {
    setErrors({});
    setForm({
      id: row.id,
      name: row.name || "",
      description: row.description || "",
      price: String(row.price ?? ""),
      duration_min: String(row.duration_min ?? 60),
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
          url: isEdit ? `/court-services/${form.id}` : "/court-services",
          data: {
            name: form.name,
            description: form.description || undefined,
            price: Number(form.price),
            duration_min: Number(form.duration_min),
          },
        },
        {
          successMessage: isEdit ? "Service updated" : "Service created",
          onError: setErrors,
          onSuccess: () => {
            setIsOpen(false);
            load();
          },
        }
      );
    } catch {
      // handled
    }
  };

  const toggle = async (row) => {
    try {
      await request(
        {
          method: "PUT",
          url: `/court-services/${row.id}/status`,
          data: { is_active: !row.is_active },
        },
        { successMessage: row.is_active ? "Deactivated" : "Activated", onSuccess: load }
      );
    } catch {
      // handled
    }
  };

  return (
    <div>
      <PageHeader
        title="Court services"
        description="Catalogue citizens pay against. Duration is used for slot occupancy."
        actions={<Button onClick={openAdd}>Add service</Button>}
      />
      {isLoading && items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No services yet.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-medium">{row.name}</td>
                  <td className="px-4 py-3">${Number(row.price).toFixed(2)}</td>
                  <td className="px-4 py-3">{row.duration_min} min</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">{row.is_active ? "Active" : "Inactive"}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <RowActions
                      items={[
                        { label: "Edit", onClick: () => openEdit(row) },
                        {
                          label: row.is_active ? "Deactivate" : "Activate",
                          onClick: () => toggle(row),
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit service" : "Add service"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-3">
            <FormError error={errors.general} />
            <div>
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label>Description (optional)</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <div>
              <Label>Price (USD)</Label>
              <Input
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label>Duration (minutes)</Label>
              <Input
                type="number"
                min="15"
                step="15"
                value={form.duration_min}
                onChange={(e) => setForm((p) => ({ ...p, duration_min: e.target.value }))}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

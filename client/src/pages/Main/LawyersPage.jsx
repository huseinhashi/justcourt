import { useEffect, useState } from "react";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader } from "@/components/PageChrome";
import { RowActions } from "@/components/RowActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/ErrorComponents";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const apiOrigin = import.meta.env.VITE_API_URL || "http://localhost:5000";

const emptyForm = {
  id: null,
  full_name: "",
  email: "",
  password: "",
  phone: "",
  firm_name: "",
  bar_number: "",
  approval_status: "approved",
};

function fileHref(path) {
  if (!path) return "#";
  if (/^https?:\/\//i.test(path)) return path;
  return `${apiOrigin}/${String(path).replace(/^\//, "")}`;
}

function fileLabel(path, index) {
  const name = String(path || "").split("/").pop();
  return name || `File ${index + 1}`;
}

export default function LawyersPage() {
  const { request, isLoading } = useApiRequest();
  const [lawyers, setLawyers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(emptyForm);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const load = async () => {
    try {
      const data = await request({ method: "GET", url: "/users/lawyers" });
      setLawyers(data.data || []);
    } catch {
      // handled
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openView = async (lawyer) => {
    setSelected(lawyer);
    setDetailLoading(true);
    try {
      const data = await request({ method: "GET", url: `/users/lawyers/${lawyer.id}` });
      setSelected(data.data || lawyer);
    } catch {
      setSelected(lawyer);
    } finally {
      setDetailLoading(false);
    }
  };

  const openAdd = () => {
    setErrors({});
    setForm(emptyForm);
    setIsFormOpen(true);
  };

  const openEdit = (lawyer) => {
    setErrors({});
    setForm({
      id: lawyer.id,
      full_name: lawyer.full_name || "",
      email: lawyer.email || "",
      password: "",
      phone: lawyer.phone || "",
      firm_name: lawyer.firm_name || "",
      bar_number: lawyer.bar_number || "",
      approval_status: lawyer.approval_status || "pending",
    });
    setIsFormOpen(true);
  };

  const saveLawyer = async (e) => {
    e.preventDefault();
    setErrors({});
    const isEdit = Boolean(form.id);
    try {
      await request(
        {
          method: isEdit ? "PUT" : "POST",
          url: isEdit ? `/users/lawyers/${form.id}` : "/users/lawyers",
          data: {
            full_name: form.full_name,
            email: form.email,
            phone: form.phone || undefined,
            firm_name: form.firm_name || undefined,
            bar_number: form.bar_number,
            approval_status: form.approval_status,
            ...(isEdit
              ? form.password
                ? { password: form.password }
                : {}
              : { password: form.password }),
          },
        },
        {
          successMessage: isEdit ? "Lawyer updated" : "Lawyer created",
          onSuccess: () => {
            setIsFormOpen(false);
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

  const setApproval = async (id, approval_status) => {
    const labels = {
      approved: "approved",
      rejected: "rejected",
      pending: "disapproved",
    };
    try {
      await request(
        {
          method: "PUT",
          url: `/users/lawyers/${id}/approval`,
          data: { approval_status },
        },
        {
          successMessage: `Lawyer ${labels[approval_status] || approval_status}`,
          onSuccess: async () => {
            await load();
            if (selected?.id === id) {
              const data = await request({ method: "GET", url: `/users/lawyers/${id}` });
              setSelected(data.data || null);
            }
          },
        }
      );
    } catch {
      // handled
    }
  };

  const toggleActive = async (lawyer) => {
    const next = !lawyer.is_active;
    try {
      await request(
        {
          method: "PUT",
          url: `/users/lawyers/${lawyer.id}/status`,
          data: { is_active: next },
        },
        {
          successMessage: next ? "Lawyer activated" : "Lawyer deactivated",
          onSuccess: async () => {
            await load();
            if (selected?.id === lawyer.id) {
              const data = await request({
                method: "GET",
                url: `/users/lawyers/${lawyer.id}`,
              });
              setSelected(data.data || null);
            }
          },
        }
      );
    } catch {
      // handled
    }
  };

  const lawyerActions = (lawyer, { includeView = true } = {}) => {
    const items = [];
    if (includeView) {
      items.push({ label: "View", onClick: () => openView(lawyer) });
    }
    items.push({ label: "Edit", onClick: () => openEdit(lawyer) });

    if (lawyer.approval_status === "pending") {
      items.push(
        { label: "Approve", onClick: () => setApproval(lawyer.id, "approved") },
        {
          label: "Reject",
          variant: "destructive",
          onClick: () => setApproval(lawyer.id, "rejected"),
        }
      );
    } else if (lawyer.approval_status === "approved") {
      items.push({
        label: "Disapprove",
        variant: "destructive",
        onClick: () => setApproval(lawyer.id, "pending"),
      });
    } else if (lawyer.approval_status === "rejected") {
      items.push({ label: "Approve", onClick: () => setApproval(lawyer.id, "approved") });
    }

    items.push(
      { separator: true },
      {
        label: lawyer.is_active === false ? "Activate" : "Deactivate",
        variant: lawyer.is_active === false ? "default" : "destructive",
        onClick: () => toggleActive(lawyer),
      }
    );
    return items;
  };

  const files = Array.isArray(selected?.verification_files)
    ? selected.verification_files
    : [];

  return (
    <div>
      <PageHeader
        title="Lawyers"
        description="Create, edit, approve, and activate lawyer accounts"
        actions={<Button onClick={openAdd}>+ Add lawyer</Button>}
      />
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Bar #</th>
              <th className="px-4 py-3 font-medium">Approval</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {lawyers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  {isLoading ? "Loading..." : "No lawyers found."}
                </td>
              </tr>
            ) : (
              lawyers.map((l) => (
                <tr key={l.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{l.full_name}</td>
                  <td className="px-4 py-3">{l.email}</td>
                  <td className="px-4 py-3">{l.bar_number}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize">
                      {l.approval_status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">
                      {l.is_active === false ? "Inactive" : "Active"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <RowActions items={lawyerActions(l)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Lawyer details</DialogTitle>
          </DialogHeader>

          {detailLoading && !selected ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : selected ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-foreground">{selected.full_name}</p>
                  <p className="text-sm text-muted-foreground">{selected.email}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge variant="outline" className="capitalize">
                    {selected.approval_status}
                  </Badge>
                  <Badge variant="outline">
                    {selected.is_active === false ? "Inactive" : "Active"}
                  </Badge>
                </div>
              </div>

              <section className="grid gap-3 text-sm sm:grid-cols-2">
                <p>
                  <span className="text-muted-foreground">Phone:</span>{" "}
                  {selected.phone || "—"}
                </p>
                <p>
                  <span className="text-muted-foreground">Bar number:</span>{" "}
                  {selected.bar_number || "—"}
                </p>
                <p className="sm:col-span-2">
                  <span className="text-muted-foreground">Firm:</span>{" "}
                  {selected.firm_name || "—"}
                </p>
              </section>

              <section>
                <h2 className="mb-2 text-sm font-medium">Verification files</h2>
                {files.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No files uploaded.</p>
                ) : (
                  <ul className="space-y-1 text-sm">
                    {files.map((path, index) => (
                      <li key={`${path}-${index}`}>
                        <a
                          className="underline-offset-4 hover:underline"
                          href={fileHref(path)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {fileLabel(path, index)}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          ) : null}

          <DialogFooter className="flex-wrap gap-2 sm:justify-between">
            {selected ? (
              <RowActions items={lawyerActions(selected, { includeView: false })} />
            ) : (
              <span />
            )}
            <Button type="button" variant="outline" onClick={() => setSelected(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setErrors({});
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit lawyer" : "Add lawyer"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveLawyer} className="space-y-4">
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
              <Label>Bar number</Label>
              <Input
                value={form.bar_number}
                onChange={(e) => setForm((p) => ({ ...p, bar_number: e.target.value }))}
                required
              />
              <FormError error={errors.bar_number} />
            </div>
            <div className="space-y-2">
              <Label>Firm (optional)</Label>
              <Input
                value={form.firm_name}
                onChange={(e) => setForm((p) => ({ ...p, firm_name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Phone (optional)</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Approval status</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
                value={form.approval_status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, approval_status: e.target.value }))
                }
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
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

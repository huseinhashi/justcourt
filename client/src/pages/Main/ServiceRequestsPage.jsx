import { useEffect, useState } from "react";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader } from "@/components/PageChrome";
import { RowActions } from "@/components/RowActions";
import { Badge } from "@/components/ui/badge";

export default function ServiceRequestsPage() {
  const { request, isLoading } = useApiRequest();
  const [items, setItems] = useState([]);

  const load = async () => {
    try {
      const data = await request({ method: "GET", url: "/appointments" });
      setItems(data.data || []);
    } catch {
      // handled
    }
  };

  useEffect(() => {
    load();
  }, []);

  const act = async (id, action) => {
    try {
      await request(
        { method: "PUT", url: `/appointments/${id}/${action}` },
        {
          successMessage: "Completed",
          onSuccess: load,
        }
      );
    } catch {
      // handled
    }
  };

  const requesterName = (a) =>
    a.requester?.full_name || a.User?.full_name || `User #${a.requested_by}`;

  return (
    <div>
      <PageHeader
        title="Service requests"
        description="Paid bookings for this court. Complete after the citizen is served."
      />
      {isLoading && items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No requests.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Requester</th>
                <th className="px-4 py-3 font-medium">Court</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.map((a) => (
                <tr key={a.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{a.type}</td>
                  <td className="px-4 py-3">
                    {a.date ? `${a.date} ${a.time || ""}` : "—"}
                  </td>
                  <td className="px-4 py-3">{requesterName(a)}</td>
                  <td className="px-4 py-3">{a.Court?.name || "—"}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize">
                      {a.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <RowActions
                      items={[
                        { label: "View", to: `/services/${a.id}` },
                        a.status === "paid" && {
                          label: "Complete",
                          onClick: () => act(a.id, "complete"),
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
    </div>
  );
}

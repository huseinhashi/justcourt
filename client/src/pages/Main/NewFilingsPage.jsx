import { useEffect, useState } from "react";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader } from "@/components/PageChrome";
import { RowActions } from "@/components/RowActions";
import { Badge } from "@/components/ui/badge";

export default function NewFilingsPage() {
  const { request, isLoading } = useApiRequest();
  const [cases, setCases] = useState([]);

  const load = async () => {
    try {
      const data = await request({ method: "GET", url: "/cases/new-filings" });
      setCases(data.data || []);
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
        { method: "PUT", url: `/cases/${id}/${action}` },
        {
          successMessage: action === "approve" ? "Case approved" : "Case rejected",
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
        title="New filings"
        description="Submitted cases waiting for review"
      />

      {isLoading && cases.length === 0 ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : cases.length === 0 ? (
        <p className="text-sm text-muted-foreground">No pending filings.</p>
      ) : (
        <div className="overflow-x-auto border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Case #</th>
                <th className="px-3 py-2 font-medium">Title</th>
                <th className="px-3 py-2 font-medium">Type</th>
                <th className="px-3 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {cases.map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-2 font-mono text-xs">{c.case_number}</td>
                  <td className="px-3 py-2">{c.title}</td>
                  <td className="px-3 py-2">
                    <Badge variant="outline" className="capitalize">
                      {c.case_type}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <RowActions
                      items={[
                        { label: "Open", to: `/cases/${c.id}` },
                        { label: "Approve", onClick: () => act(c.id, "approve") },
                        {
                          label: "Reject",
                          variant: "destructive",
                          onClick: () => act(c.id, "reject"),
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

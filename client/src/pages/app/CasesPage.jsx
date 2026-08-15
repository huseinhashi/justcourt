import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "@/contexts/AuthContext";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader } from "@/components/PageChrome";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function CasesPage() {
  const { user } = useAuth();
  const { request, isLoading } = useApiRequest();
  const [cases, setCases] = useState([]);

  const isStaff = user?.role === "court_staff";

  const load = async () => {
    try {
      const data = await request({
        method: "GET",
        url: isStaff ? "/cases" : "/cases/mine",
      });
      setCases(data.data || []);
    } catch {
      // handled
    }
  };

  useEffect(() => {
    load();
  }, [user?.role]);

  return (
    <div>
      <PageHeader
        title={isStaff ? "All cases" : "My cases"}
        description={
          isStaff
            ? "Cases at your court"
            : "Cases linked to your account"
        }
      />

      {isLoading && cases.length === 0 ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : cases.length === 0 ? (
        <p className="text-sm text-muted-foreground">No cases found.</p>
      ) : (
        <div className="overflow-x-auto border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Case #</th>
                <th className="px-3 py-2 font-medium">Title</th>
                <th className="px-3 py-2 font-medium">Type</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {cases.map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-2 font-mono text-xs">{c.case_number}</td>
                  <td className="px-3 py-2">{c.title}</td>
                  <td className="px-3 py-2 capitalize">{c.case_type}</td>
                  <td className="px-3 py-2">
                    <Badge variant="outline" className="capitalize">
                      {c.status?.replaceAll("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <Button variant="ghost" size="sm" render={<Link to={`/cases/${c.id}`} />}>
                      Open
                    </Button>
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

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader } from "@/components/PageChrome";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function MyHearingsPage() {
  const { request, isLoading } = useApiRequest();
  const [hearings, setHearings] = useState([]);

  useEffect(() => {
    request({ method: "GET", url: "/hearings/mine" })
      .then((data) => setHearings(data.data || []))
      .catch(() => {});
  }, []);

  return (
    <div>
      <PageHeader title="My hearings" description="Upcoming hearings assigned to you" />
      {isLoading && hearings.length === 0 ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : hearings.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hearings scheduled.</p>
      ) : (
        <div className="overflow-x-auto border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Time</th>
                <th className="px-3 py-2">Case</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {hearings.map((h) => (
                <tr key={h.id}>
                  <td className="px-3 py-2">{h.date}</td>
                  <td className="px-3 py-2">{h.time}</td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {h.Case?.case_number || h.case_id}
                  </td>
                  <td className="px-3 py-2">
                    <Badge variant="outline" className="capitalize">
                      {h.status}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      render={<Link to={`/cases/${h.case_id || h.Case?.id}`} />}
                    >
                      Open case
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

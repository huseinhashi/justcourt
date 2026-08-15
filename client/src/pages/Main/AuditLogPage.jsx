import { useEffect, useState } from "react";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader } from "@/components/PageChrome";
import { format } from "date-fns";

export default function AuditLogPage() {
  const { request, isLoading } = useApiRequest();
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    request({ method: "GET", url: "/audit-logs" })
      .then((data) => setLogs(data.data || []))
      .catch(() => {});
  }, []);

  return (
    <div>
      <PageHeader title="Audit log" description="System activity" />
      {isLoading && logs.length === 0 ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : logs.length === 0 ? (
        <p className="text-sm text-muted-foreground">No log entries.</p>
      ) : (
        <div className="overflow-x-auto border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2">When</th>
                <th className="px-3 py-2">User</th>
                <th className="px-3 py-2">Action</th>
                <th className="px-3 py-2">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-3 py-2 whitespace-nowrap text-xs">
                    {log.createdAt
                      ? format(new Date(log.createdAt), "MMM d, yyyy HH:mm")
                      : "—"}
                  </td>
                  <td className="px-3 py-2">{log.User?.full_name || log.actor_id}</td>
                  <td className="px-3 py-2">{log.action}</td>
                  <td className="px-3 py-2 text-muted-foreground">{log.entity || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

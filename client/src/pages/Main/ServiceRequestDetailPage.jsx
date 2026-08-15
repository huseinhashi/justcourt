import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader } from "@/components/PageChrome";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ErrorComponents";

export default function ServiceRequestDetailPage() {
  const { id } = useParams();
  const { request, isLoading } = useApiRequest();
  const [item, setItem] = useState(null);
  const [errors, setErrors] = useState({});

  const load = async () => {
    try {
      const data = await request({ method: "GET", url: `/appointments/${id}` });
      setItem(data.data);
      setErrors({});
    } catch {
      setItem(null);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const act = async (action) => {
    setErrors({});
    try {
      await request(
        { method: "PUT", url: `/appointments/${id}/${action}` },
        {
          successMessage: "Completed",
          onSuccess: load,
          onError: setErrors,
        }
      );
    } catch {
      // handled
    }
  };

  if (!item && isLoading) {
    return <p className="text-sm text-muted-foreground">Loading request...</p>;
  }

  if (!item) {
    return (
      <div>
        <PageHeader title="Request not found" />
        <Button variant="outline" render={<Link to="/services" />}>
          Back to service requests
        </Button>
      </div>
    );
  }

  const requester = item.requester || item.User;

  return (
    <div className="space-y-8">
      <PageHeader
        title={item.type}
        description={`Service request #${item.id}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="capitalize">
              {item.status}
            </Badge>
            <Button variant="outline" render={<Link to="/services" />}>
              Back
            </Button>
          </div>
        }
      />

      <FormError error={errors.general} />

      <section className="grid gap-3 text-sm sm:grid-cols-2">
        <p>
          <span className="text-muted-foreground">When:</span>{" "}
          {item.date ? `${item.date} ${item.time || ""}` : "—"}
        </p>
        <p>
          <span className="text-muted-foreground">Paid:</span>{" "}
          {item.Payment?.amount != null ? `$${Number(item.Payment.amount).toFixed(2)}` : "—"}
        </p>
        <p>
          <span className="text-muted-foreground">Status:</span>{" "}
          <span className="capitalize">{item.status}</span>
        </p>
        <p>
          <span className="text-muted-foreground">Court:</span>{" "}
          {item.Court?.name || "—"}
          {item.Court?.location ? ` — ${item.Court.location}` : ""}
        </p>
        <p>
          <span className="text-muted-foreground">Submitted:</span>{" "}
          {item.createdAt
            ? new Date(item.createdAt).toLocaleString()
            : "—"}
        </p>
        <p>
          <span className="text-muted-foreground">Last updated:</span>{" "}
          {item.updatedAt
            ? new Date(item.updatedAt).toLocaleString()
            : "—"}
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-medium">Requester</h2>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <p>
            <span className="text-muted-foreground">Name:</span>{" "}
            {requester?.full_name || "—"}
          </p>
          <p>
            <span className="text-muted-foreground">Email:</span>{" "}
            {requester?.email || "—"}
          </p>
          <p>
            <span className="text-muted-foreground">Phone:</span>{" "}
            {requester?.phone || "—"}
          </p>
          <p>
            <span className="text-muted-foreground">Role:</span>{" "}
            <span className="capitalize">
              {requester?.role?.replaceAll("_", " ") || "—"}
            </span>
          </p>
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-medium">Notes</h2>
        <p className="text-sm whitespace-pre-wrap text-muted-foreground">
          {item.notes?.trim() ? item.notes : "No notes provided."}
        </p>
      </section>

      <section className="flex flex-wrap gap-2">
        {item.status === "paid" && (
          <Button onClick={() => act("complete")} disabled={isLoading}>
            Mark complete
          </Button>
        )}
      </section>
    </div>
  );
}

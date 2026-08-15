import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "@/contexts/AuthContext";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader, fieldClass } from "@/components/PageChrome";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormError } from "@/components/ErrorComponents";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function CaseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { request, isLoading } = useApiRequest();
  const [caseData, setCaseData] = useState(null);
  const [errors, setErrors] = useState({});
  const [judges, setJudges] = useState([]);
  const [courts, setCourts] = useState([]);
  const [hearing, setHearing] = useState({ date: "", time: "", judge_id: "" });
  const [hearingSlots, setHearingSlots] = useState([]);
  const [outcomes, setOutcomes] = useState({});
  const [judgment, setJudgment] = useState("");
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferCourtId, setTransferCourtId] = useState("");
  const [transferErrors, setTransferErrors] = useState({});

  const isStaff = user?.role === "court_staff";
  const pad = (n) => String(n).padStart(2, "0");
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const nowTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const openHearing = (caseData?.Hearings || []).find((h) => h.status === "scheduled");
  const canSchedule =
    isStaff &&
    !openHearing &&
    ["summons_issued", "hearing_scheduled", "in_progress"].includes(caseData?.status);
  const canTransfer = isStaff && caseData && !["closed", "rejected"].includes(caseData.status);
  const canClose = caseData?.status === "judgment";
  const canIssueJudgment =
    user?.role === "judge" &&
    caseData?.status === "in_progress" &&
    caseData?.judge_id === user.id &&
    !openHearing;
  const displayJudge =
    openHearing?.judge?.full_name || caseData?.judge?.full_name || "—";

  const load = async () => {
    try {
      const data = await request({ method: "GET", url: `/cases/${id}` });
      setCaseData(data.data);
      return data.data;
    } catch {
      setCaseData(null);
      return null;
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    if (!isStaff) return;
    request({ method: "GET", url: "/users/judges" })
      .then((data) => setJudges(data.data || []))
      .catch(() => setJudges([]));
  }, [isStaff]);

  useEffect(() => {
    if (!canTransfer) return;
    request({ method: "GET", url: "/courts" })
      .then((data) => setCourts(data.data || []))
      .catch(() => setCourts([]));
  }, [canTransfer, caseData?.court_id]);

  useEffect(() => {
    if (!canSchedule || !hearing.date || !caseData?.court_id) {
      setHearingSlots([]);
      return;
    }
    const q = new URLSearchParams({ date: hearing.date, kind: "hearing" });
    if (hearing.judge_id) q.set("judge_id", String(hearing.judge_id));
    request({ method: "GET", url: `/courts/${caseData.court_id}/slots?${q}` })
      .then((data) => setHearingSlots(data.data?.slots || []))
      .catch(() => setHearingSlots([]));
  }, [canSchedule, hearing.date, hearing.judge_id, caseData?.court_id]);

  if (!caseData && isLoading) {
    return <p className="text-sm text-muted-foreground">Loading case...</p>;
  }

  if (!caseData) {
    return (
      <div>
        <PageHeader title="Case not found" />
        <Button variant="outline" render={<Link to="/cases" />}>
          Back to cases
        </Button>
      </div>
    );
  }

  const run = (config, successMessage) =>
    request(config, { successMessage, onSuccess: load, onError: setErrors });

  const transferCourts = courts.filter((c) => c.id !== caseData.court_id);

  const openTransfer = () => {
    setTransferErrors({});
    setTransferCourtId("");
    setTransferOpen(true);
  };

  const submitTransfer = async (e) => {
    e.preventDefault();
    setTransferErrors({});
    try {
      await request(
        {
          method: "PUT",
          url: `/cases/${id}/transfer`,
          data: { court_id: Number(transferCourtId) },
        },
        {
          successMessage: "Case transferred",
          onError: setTransferErrors,
        }
      );
      setTransferOpen(false);
      navigate("/cases");
    } catch {
      // handled
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title={caseData.case_number}
        description={caseData.title}
        actions={
          <Badge variant="outline" className="capitalize">
            {caseData.status?.replaceAll("_", " ")}
          </Badge>
        }
      />

      <FormError error={errors.general} />

      <section className="grid gap-3 text-sm sm:grid-cols-2">
        <p>
          <span className="text-muted-foreground">Type:</span>{" "}
          <span className="capitalize">{caseData.case_type}</span>
        </p>
        <p>
          <span className="text-muted-foreground">Court:</span>{" "}
          {caseData.Court?.name || caseData.court_id}
        </p>
        <p>
          <span className="text-muted-foreground">Filed by:</span>{" "}
          {caseData.filer?.full_name || "—"}
        </p>
        <p>
          <span className="text-muted-foreground">
            {openHearing ? "Hearing judge" : "Judge"}:
          </span>{" "}
          {displayJudge}
        </p>
        <p>
          <span className="text-muted-foreground">Lawyer:</span>{" "}
          {caseData.lawyer?.full_name || "—"}
        </p>
        <p className="sm:col-span-2">
          <span className="text-muted-foreground">Description:</span> {caseData.description}
        </p>
      </section>

      {caseData.CaseParties?.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-medium">Parties</h2>
          <ul className="space-y-1 text-sm">
            {caseData.CaseParties.map((p) => (
              <li key={p.id}>
                <span className="capitalize text-muted-foreground">{p.role}:</span> {p.name}
              </li>
            ))}
          </ul>
        </section>
      )}

      {caseData.CaseDocuments?.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-medium">Documents</h2>
          <ul className="space-y-1 text-sm">
            {caseData.CaseDocuments.map((d) => (
              <li key={d.id}>
                <a
                  className="underline-offset-4 hover:underline"
                  href={`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/${d.path}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {d.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {caseData.Summons?.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-medium">Summons</h2>
          <ul className="space-y-1 text-sm">
            {caseData.Summons.map((s) => (
              <li key={s.id}>
                #{s.id} — <span className="capitalize">{s.status}</span>
                {isStaff && s.status !== "acknowledged" && (
                  <Button
                    className="ml-2"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const next =
                        s.status === "issued"
                          ? "served"
                          : s.status === "served"
                            ? "acknowledged"
                            : null;
                      if (!next) return;
                      run(
                        { method: "PUT", url: `/summons/${s.id}/status`, data: { status: next } },
                        `Summons marked ${next}`
                      );
                    }}
                  >
                    Advance status
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {caseData.Hearings?.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-medium">Hearings</h2>
          <ul className="space-y-2 text-sm">
            {caseData.Hearings.map((h) => (
              <li key={h.id} className="border border-border p-3">
                <p>
                  {h.date} {h.time} — <span className="capitalize">{h.status}</span>
                  {h.judge?.full_name ? ` — ${h.judge.full_name}` : ""}
                </p>
                {h.outcome && <p className="text-muted-foreground">Outcome: {h.outcome}</p>}
                {user?.role === "judge" &&
                  h.status === "scheduled" &&
                  h.judge_id === user.id && (
                  <div className="mt-2 flex flex-wrap items-end gap-2">
                    <Textarea
                      placeholder="Outcome"
                      value={outcomes[h.id] || ""}
                      onChange={(e) =>
                        setOutcomes((prev) => ({ ...prev, [h.id]: e.target.value }))
                      }
                      className="max-w-md"
                    />
                    <Button
                      size="sm"
                      onClick={() =>
                        run(
                          {
                            method: "PUT",
                            url: `/hearings/${h.id}/outcome`,
                            data: { outcome: outcomes[h.id] || "" },
                          },
                          "Outcome recorded"
                        )
                      }
                    >
                      Record outcome
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {isStaff && (
        <section className="space-y-4 border border-border p-4">
          <h2 className="text-sm font-medium">Staff actions</h2>
          <div className="flex flex-wrap gap-2">
            {caseData.status === "submitted" && (
              <>
                <Button onClick={() => run({ method: "PUT", url: `/cases/${id}/approve` }, "Approved")}>
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => run({ method: "PUT", url: `/cases/${id}/reject` }, "Rejected")}
                >
                  Reject
                </Button>
              </>
            )}
            {caseData.status === "approved" && (
              <Button
                onClick={() =>
                  run({ method: "POST", url: `/summons/${id}/generate` }, "Summons generated")
                }
              >
                Generate summons
              </Button>
            )}
            {canSchedule && (
              <form
                className="flex w-full flex-wrap items-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const when = new Date(`${hearing.date}T${hearing.time}:00`);
                  if (Number.isNaN(when.getTime()) || when.getTime() < Date.now()) {
                    setErrors({ general: "Hearing date and time cannot be in the past" });
                    return;
                  }
                  run(
                    {
                      method: "POST",
                      url: "/hearings",
                      data: {
                        case_id: Number(id),
                        date: hearing.date,
                        time: hearing.time,
                        judge_id: Number(hearing.judge_id),
                      },
                    },
                    "Hearing scheduled"
                  );
                }}
              >
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    min={todayStr}
                    value={hearing.date}
                    onChange={(e) => setHearing((p) => ({ ...p, date: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label>Time</Label>
                  <select
                    className={fieldClass}
                    value={hearing.time}
                    onChange={(e) => setHearing((p) => ({ ...p, time: e.target.value }))}
                    required
                  >
                    <option value="">Select slot</option>
                    {hearingSlots.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  {hearing.date && hearingSlots.length === 0 && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      No open 60-minute slots this day for the selected judge.
                    </p>
                  )}
                </div>
                <div className="min-w-[12rem]">
                  <Label htmlFor="hearing-judge">Judge</Label>
                  <select
                    id="hearing-judge"
                    className={fieldClass}
                    value={hearing.judge_id}
                    onChange={(e) => setHearing((p) => ({ ...p, judge_id: e.target.value }))}
                    required
                  >
                    <option value="">Select judge</option>
                    {judges.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.full_name}
                      </option>
                    ))}
                  </select>
                </div>
                <Button type="submit">Schedule hearing</Button>
              </form>
            )}
            {canTransfer && (
              <Button variant="outline" onClick={openTransfer}>
                Transfer
              </Button>
            )}
            {canClose && (
              <Button
                variant="outline"
                onClick={() => run({ method: "PUT", url: `/cases/${id}/close` }, "Case closed")}
              >
                Close case
              </Button>
            )}
          </div>
        </section>
      )}

      {user?.role === "judge" && (canIssueJudgment || canClose) && (
        <section className="space-y-2 border border-border p-4">
          {canIssueJudgment && (
            <>
              <h2 className="text-sm font-medium">Issue judgment</h2>
              <Textarea value={judgment} onChange={(e) => setJudgment(e.target.value)} />
              <Button
                onClick={() => {
                  const body = new FormData();
                  body.append("outcome", judgment);
                  run(
                    {
                      method: "PUT",
                      url: `/cases/${id}/judgment`,
                      data: body,
                    },
                    "Judgment issued"
                  );
                }}
              >
                Issue judgment
              </Button>
            </>
          )}
          {canClose && (
            <Button
              variant="outline"
              onClick={() => run({ method: "PUT", url: `/cases/${id}/close` }, "Case closed")}
            >
              Close case
            </Button>
          )}
        </section>
      )}

      <Dialog
        open={transferOpen}
        onOpenChange={(open) => {
          setTransferOpen(open);
          if (!open) setTransferErrors({});
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transfer case</DialogTitle>
          </DialogHeader>
          <form onSubmit={submitTransfer} className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Moves this case to another court, clears the assigned judge, and cancels any
              scheduled hearings. Completed hearings are kept for history.
            </p>
            <FormError error={transferErrors.general} />
            <div className="space-y-2">
              <Label htmlFor="transfer-court">Destination court</Label>
              <select
                id="transfer-court"
                className={fieldClass}
                value={transferCourtId}
                onChange={(e) => setTransferCourtId(e.target.value)}
                required
              >
                <option value="">Select court</option>
                {transferCourts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.location}
                  </option>
                ))}
              </select>
              <FormError error={transferErrors.court_id} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setTransferOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading || !transferCourtId}>
                {isLoading ? "Transferring..." : "Confirm transfer"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

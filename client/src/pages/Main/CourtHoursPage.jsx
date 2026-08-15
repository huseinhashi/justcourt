import { useEffect, useState } from "react";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader, fieldClass } from "@/components/PageChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/ErrorComponents";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const emptyHours = DAYS.map((_, d) => ({
  day_of_week: d,
  start_time: "08:00",
  end_time: "16:00",
  is_working: d <= 4,
}));

const hhmm = (t) => (t ? String(t).slice(0, 5) : "08:00");

export default function CourtHoursPage() {
  const { request, isLoading } = useApiRequest();
  const [hours, setHours] = useState(emptyHours);
  const [capacity, setCapacity] = useState(1);
  const [closures, setClosures] = useState([]);
  const [errors, setErrors] = useState({});
  const [closure, setClosure] = useState({ off_date: "", start_time: "", end_time: "", reason: "" });

  const load = async () => {
    try {
      const data = await request({ method: "GET", url: "/courts/mine/hours" });
      const rows = data.data?.hours || [];
      if (rows.length === 7) {
        setHours(
          [...rows]
            .sort((a, b) => a.day_of_week - b.day_of_week)
            .map((h) => ({
              day_of_week: h.day_of_week,
              start_time: hhmm(h.start_time),
              end_time: hhmm(h.end_time),
              is_working: Boolean(h.is_working),
            }))
        );
      }
      setCapacity(data.data?.slot_capacity || 1);
      setClosures(data.data?.closures || []);
    } catch {
      // handled
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setErrors({});
    try {
      await request(
        {
          method: "PUT",
          url: "/courts/mine/hours",
          data: { slot_capacity: Number(capacity), hours },
        },
        { successMessage: "Hours saved", onError: setErrors, onSuccess: load }
      );
    } catch {
      // handled
    }
  };

  const addClosure = async (e) => {
    e.preventDefault();
    try {
      await request(
        {
          method: "POST",
          url: "/courts/mine/closures",
          data: {
            off_date: closure.off_date,
            start_time: closure.start_time || null,
            end_time: closure.end_time || null,
            reason: closure.reason || undefined,
          },
        },
        { successMessage: "Closure added", onSuccess: load }
      );
      setClosure({ off_date: "", start_time: "", end_time: "", reason: "" });
    } catch {
      // handled
    }
  };

  const removeClosure = async (id) => {
    try {
      await request(
        { method: "DELETE", url: `/courts/mine/closures/${id}` },
        { successMessage: "Removed", onSuccess: load }
      );
    } catch {
      // handled
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Working hours"
        description="Court-wide hours. Citizen bookings: N per slot (default 1). Hearings: 60-minute slots; two judges may share a time."
      />
      <FormError error={errors.general} />
      <form onSubmit={save} className="space-y-4">
        <div className="max-w-xs">
          <Label>Bookings per slot (N)</Label>
          <Input
            type="number"
            min="1"
            max="50"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            1 = one counter. Raise N if several clerks can serve at the same time.
          </p>
        </div>
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Day</th>
                <th className="px-3 py-2">Open</th>
                <th className="px-3 py-2">Start</th>
                <th className="px-3 py-2">End</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {hours.map((h, i) => (
                <tr key={h.day_of_week}>
                  <td className="px-3 py-2">{DAYS[h.day_of_week]}</td>
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={h.is_working}
                      onChange={(e) =>
                        setHours((prev) =>
                          prev.map((row, idx) =>
                            idx === i ? { ...row, is_working: e.target.checked } : row
                          )
                        )
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="time"
                      className={fieldClass}
                      value={h.start_time}
                      onChange={(e) =>
                        setHours((prev) =>
                          prev.map((row, idx) =>
                            idx === i ? { ...row, start_time: e.target.value } : row
                          )
                        )
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="time"
                      value={h.end_time}
                      onChange={(e) =>
                        setHours((prev) =>
                          prev.map((row, idx) =>
                            idx === i ? { ...row, end_time: e.target.value } : row
                          )
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Button type="submit" disabled={isLoading}>
          Save hours
        </Button>
      </form>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Closed dates</h2>
        <form onSubmit={addClosure} className="flex flex-wrap items-end gap-2">
          <div>
            <Label>Date</Label>
            <Input
              type="date"
              value={closure.off_date}
              onChange={(e) => setClosure((p) => ({ ...p, off_date: e.target.value }))}
              required
            />
          </div>
          <div>
            <Label>From (optional)</Label>
            <Input
              type="time"
              value={closure.start_time}
              onChange={(e) => setClosure((p) => ({ ...p, start_time: e.target.value }))}
            />
          </div>
          <div>
            <Label>To (optional)</Label>
            <Input
              type="time"
              value={closure.end_time}
              onChange={(e) => setClosure((p) => ({ ...p, end_time: e.target.value }))}
            />
          </div>
          <div>
            <Label>Reason</Label>
            <Input
              value={closure.reason}
              onChange={(e) => setClosure((p) => ({ ...p, reason: e.target.value }))}
            />
          </div>
          <Button type="submit" variant="outline">
            Add
          </Button>
        </form>
        <ul className="space-y-1 text-sm">
          {closures.map((c) => (
            <li key={c.id} className="flex items-center justify-between border border-border px-3 py-2">
              <span>
                {c.off_date}
                {c.start_time ? ` ${String(c.start_time).slice(0, 5)}–${String(c.end_time).slice(0, 5)}` : " (full day)"}
                {c.reason ? ` — ${c.reason}` : ""}
              </span>
              <Button size="sm" variant="ghost" onClick={() => removeClosure(c.id)}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

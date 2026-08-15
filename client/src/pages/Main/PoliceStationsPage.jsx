import { useEffect, useState } from "react";
import { useApiRequest } from "@/hooks/useApiRequest";
import { PageHeader, fieldClass } from "@/components/PageChrome";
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

const emptyStation = { id: null, name: "", court_id: "" };

export default function PoliceStationsPage() {
  const { request, isLoading } = useApiRequest();
  const [stations, setStations] = useState([]);
  const [courts, setCourts] = useState([]);
  const [errors, setErrors] = useState({});
  const [stationForm, setStationForm] = useState(emptyStation);
  const [isStationOpen, setIsStationOpen] = useState(false);

  const load = async () => {
    try {
      const [s, c] = await Promise.all([
        request({ method: "GET", url: "/police-stations" }),
        request({ method: "GET", url: "/courts" }),
      ]);
      setStations(s.data || []);
      setCourts(c.data || []);
    } catch {
      // handled
    }
  };

  useEffect(() => {
    load();
  }, []);

  const courtLabel = (s) => s.Court?.name || s.court_id;

  const openAddStation = () => {
    setErrors({});
    setStationForm(emptyStation);
    setIsStationOpen(true);
  };

  const openEditStation = (station) => {
    setErrors({});
    setStationForm({
      id: station.id,
      name: station.name || "",
      court_id: station.court_id ? String(station.court_id) : "",
    });
    setIsStationOpen(true);
  };

  const saveStation = async (e) => {
    e.preventDefault();
    setErrors({});
    try {
      await request(
        {
          method: "POST",
          url: "/police-stations/save",
          data: {
            ...(stationForm.id ? { id: stationForm.id } : {}),
            name: stationForm.name,
            court_id: Number(stationForm.court_id),
          },
        },
        {
          successMessage: stationForm.id ? "Station updated" : "Station saved",
          onSuccess: () => {
            setIsStationOpen(false);
            setStationForm(emptyStation);
            load();
          },
          onError: setErrors,
        }
      );
    } catch {
      // handled
    }
  };

  const toggleStatus = async (station) => {
    const next = !station.is_active;
    try {
      await request(
        {
          method: "PUT",
          url: `/police-stations/${station.id}/status`,
          data: { is_active: next },
        },
        {
          successMessage: next ? "Station activated" : "Station deactivated",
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
        title="Police stations"
        description="Manage stations; open a station to manage officers"
        actions={<Button onClick={openAddStation}>+ Add station</Button>}
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Court</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {stations.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                  {isLoading ? "Loading..." : "No stations yet."}
                </td>
              </tr>
            ) : (
              stations.map((s) => (
                <tr key={s.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3">{courtLabel(s)}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">{s.is_active === false ? "Inactive" : "Active"}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <RowActions
                      items={[
                        { label: "View", to: `/police-stations/${s.id}` },
                        { label: "Edit", onClick: () => openEditStation(s) },
                        { separator: true },
                        {
                          label: s.is_active === false ? "Activate" : "Deactivate",
                          variant: s.is_active === false ? "default" : "destructive",
                          onClick: () => toggleStatus(s),
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog
        open={isStationOpen}
        onOpenChange={(open) => {
          setIsStationOpen(open);
          if (!open) setErrors({});
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {stationForm.id ? "Edit police station" : "Add police station"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={saveStation} className="space-y-4">
            <FormError error={errors.general} />
            <div className="space-y-2">
              <Label htmlFor="station-name">Name</Label>
              <Input
                id="station-name"
                value={stationForm.name}
                onChange={(e) =>
                  setStationForm((p) => ({ ...p, name: e.target.value }))
                }
                required
              />
              <FormError error={errors.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="station-court">Court</Label>
              <select
                id="station-court"
                className={fieldClass}
                value={stationForm.court_id}
                onChange={(e) =>
                  setStationForm((p) => ({ ...p, court_id: e.target.value }))
                }
                required
              >
                <option value="">Select court</option>
                {courts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.location}
                  </option>
                ))}
              </select>
              <FormError error={errors.court_id} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsStationOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Syringe, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface Vaccination {
  id: string;
  vaccine_name: string;
  due_date: string;
  status: string;
  completed_at: string | null;
}

const VaccinationSchedule = ({ userId }: { userId: string }) => {
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [open, setOpen] = useState(false);
  const [vaccineName, setVaccineName] = useState("");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    loadVaccinations();
  }, [userId]);

  const loadVaccinations = async () => {
    const { data, error } = await supabase
      .from("vaccination_schedule")
      .select("*")
      .eq("user_id", userId)
      .order("due_date", { ascending: true });

    if (error) {
      toast.error("Failed to load vaccinations");
      return;
    }

    setVaccinations(data || []);
  };

  const addVaccination = async () => {
    if (!vaccineName.trim() || !dueDate) {
      toast.error("Please fill in all fields");
      return;
    }

    const { error } = await supabase.from("vaccination_schedule").insert({
      user_id: userId,
      vaccine_name: vaccineName,
      due_date: dueDate,
      status: "scheduled",
    });

    if (error) {
      toast.error("Failed to add vaccination");
      return;
    }

    toast.success("Vaccination added successfully");
    setVaccineName("");
    setDueDate("");
    setOpen(false);
    loadVaccinations();
  };

  const markCompleted = async (id: string) => {
    const { error } = await supabase
      .from("vaccination_schedule")
      .update({
        status: "completed",
        completed_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update vaccination");
      return;
    }

    toast.success("Vaccination marked as completed");
    loadVaccinations();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Vaccination Schedule</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary-hover">
              <Plus className="w-4 h-4" />
              Add Vaccination
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Schedule Vaccination</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="vaccine">Vaccine Name</Label>
                <Input
                  id="vaccine"
                  value={vaccineName}
                  onChange={(e) => setVaccineName(e.target.value)}
                  placeholder="e.g., Flu Shot"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Due Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <Button onClick={addVaccination} className="w-full bg-primary hover:bg-primary-hover">
                Schedule
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {vaccinations.length === 0 ? (
          <Card className="p-12 text-center text-muted-foreground">
            <Syringe className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No vaccinations scheduled. Add one to stay protected.</p>
          </Card>
        ) : (
          vaccinations.map((vaccination) => (
            <Card key={vaccination.id} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <Syringe className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-1">{vaccination.vaccine_name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      Due: {new Date(vaccination.due_date).toLocaleDateString()}
                    </p>
                    <Badge
                      variant={vaccination.status === "completed" ? "default" : "secondary"}
                    >
                      {vaccination.status}
                    </Badge>
                  </div>
                </div>
                {vaccination.status !== "completed" && (
                  <Button
                    onClick={() => markCompleted(vaccination.id)}
                    variant="outline"
                    className="gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Mark Complete
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default VaccinationSchedule;

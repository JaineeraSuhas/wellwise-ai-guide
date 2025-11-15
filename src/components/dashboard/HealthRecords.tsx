import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, FileText } from "lucide-react";
import { toast } from "sonner";

interface HealthRecord {
  id: string;
  title: string;
  description: string | null;
  record_type: string;
  recorded_at: string;
}

const HealthRecords = ({ userId }: { userId: string }) => {
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [recordType, setRecordType] = useState("general");

  useEffect(() => {
    loadRecords();
  }, [userId]);

  const loadRecords = async () => {
    const { data, error } = await supabase
      .from("health_records")
      .select("*")
      .eq("user_id", userId)
      .order("recorded_at", { ascending: false });

    if (error) {
      toast.error("Failed to load records");
      return;
    }

    setRecords(data || []);
  };

  const addRecord = async () => {
    if (!title.trim()) {
      toast.error("Please enter a title");
      return;
    }

    const { error } = await supabase.from("health_records").insert({
      user_id: userId,
      title,
      description,
      record_type: recordType,
    });

    if (error) {
      toast.error("Failed to add record");
      return;
    }

    toast.success("Record added successfully");
    setTitle("");
    setDescription("");
    setRecordType("general");
    setOpen(false);
    loadRecords();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Health Records</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary-hover">
              <Plus className="w-4 h-4" />
              Add Record
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Health Record</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Blood Test Results"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Input
                  id="type"
                  value={recordType}
                  onChange={(e) => setRecordType(e.target.value)}
                  placeholder="e.g., lab result, prescription"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add details..."
                  rows={4}
                />
              </div>
              <Button onClick={addRecord} className="w-full bg-primary hover:bg-primary-hover">
                Add Record
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {records.length === 0 ? (
          <Card className="p-12 text-center text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No health records yet. Add your first record to get started.</p>
          </Card>
        ) : (
          records.map((record) => (
            <Card key={record.id} className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-1">{record.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {record.record_type} • {new Date(record.recorded_at).toLocaleDateString()}
                  </p>
                  {record.description && (
                    <p className="text-muted-foreground">{record.description}</p>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default HealthRecords;

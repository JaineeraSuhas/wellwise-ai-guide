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
import { Upload, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

interface HealthImage {
  id: string;
  image_url: string;
  image_type: string | null;
  notes: string | null;
  created_at: string;
}

const HealthImages = ({ userId }: { userId: string }) => {
  const [images, setImages] = useState<HealthImage[]>([]);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageType, setImageType] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadImages();
  }, [userId]);

  const loadImages = async () => {
    const { data, error } = await supabase
      .from("health_images")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load images");
      return;
    }

    setImages(data || []);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("health-images")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("health-images")
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase.from("health_images").insert({
        user_id: userId,
        image_url: publicUrl,
        image_type: imageType,
        notes: notes,
      });

      if (dbError) throw dbError;

      toast.success("Image uploaded successfully");
      setImageType("");
      setNotes("");
      setOpen(false);
      loadImages();
    } catch (error: any) {
      toast.error("Failed to upload image");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Health Images</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary-hover">
              <Upload className="w-4 h-4" />
              Upload Image
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload Health Image</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Input
                  id="type"
                  value={imageType}
                  onChange={(e) => setImageType(e.target.value)}
                  placeholder="e.g., rash, wound, x-ray"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any relevant notes..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="file">Select Image</Label>
                <Input
                  id="file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {images.length === 0 ? (
          <Card className="col-span-full p-12 text-center text-muted-foreground">
            <ImageIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No health images uploaded yet.</p>
          </Card>
        ) : (
          images.map((image) => (
            <Card key={image.id} className="overflow-hidden">
              <img
                src={image.image_url}
                alt={image.image_type || "Health image"}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <p className="font-semibold mb-1">{image.image_type || "Untitled"}</p>
                {image.notes && (
                  <p className="text-sm text-muted-foreground mb-2">{image.notes}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  {new Date(image.created_at).toLocaleDateString()}
                </p>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default HealthImages;

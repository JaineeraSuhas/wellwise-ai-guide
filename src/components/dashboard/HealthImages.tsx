import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Upload, Image as ImageIcon, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface HealthImage {
  id: string;
  image_url: string;
  path: string;
  image_type: string | null;
  notes: string | null;
  analysis_result: any;
  created_at: string;
}

// Older rows hold a full URL; newer ones hold the storage path.
const storagePath = (value: string) => value.split("/health-images/").pop() as string;

const HealthImages = ({ userId }: { userId: string }) => {
  const { t } = useTranslation();
  const [images, setImages] = useState<HealthImage[]>([]);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState<string | null>(null);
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

    // The bucket is private, so each picture needs a short-lived signed link.
    const rows = await Promise.all(
      (data || []).map(async (row) => {
        const { data: signed } = await supabase.storage
          .from("health-images")
          .createSignedUrl(storagePath(row.image_url), 3600);
        return { ...row, path: storagePath(row.image_url), image_url: signed?.signedUrl ?? "" };
      }),
    );
    setImages(rows);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      toast.error("Choose an image under 5 MB");
      return;
    }

    setUploading(true);

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("health-images")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: insertData, error: dbError } = await supabase
        .from("health_images")
        .insert({
          user_id: userId,
          image_url: fileName,
          image_type: imageType,
          notes: notes,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      toast.success(t('uploadImage') + ' ' + t('analyzing'));
      setImageType("");
      setNotes("");
      setOpen(false);
      loadImages();
      
      // Analyze the image
      if (insertData) {
        analyzeImage(insertData.id, fileName, imageType);
      }
    } catch (error: any) {
      toast.error("Failed to upload image");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const analyzeImage = async (imageId: string, path: string, imageType: string) => {
    setAnalyzing(imageId);
    try {
      const { data, error } = await supabase.functions.invoke('image-analysis', {
        body: { path, imageType }
      });

      if (error) throw error;

      const { error: saveError } = await supabase
        .from('health_images')
        .update({ analysis_result: { analysis: data.analysis } })
        .eq('id', imageId);
      if (saveError) throw saveError;

      toast.success(t('analysis') + ' complete');
      loadImages();
    } catch (error) {
      toast.error('Failed to analyze image');
      console.error(error);
    } finally {
      setAnalyzing(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{t('healthImages')}</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Upload className="w-4 h-4" />
              {t('uploadImage')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('uploadImage')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="type">{t('imageType')}</Label>
                <Input
                  id="type"
                  value={imageType}
                  onChange={(e) => setImageType(e.target.value)}
                  placeholder="e.g., rash, wound, x-ray"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">{t('notes')}</Label>
                <Textarea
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
            <p>{t('noImages')}</p>
          </Card>
        ) : (
          images.map((image) => (
            <Card key={image.id} className="overflow-hidden">
              <div className="aspect-square relative">
                <img
                  src={image.image_url}
                  alt={image.image_type || "Health image"}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-4 space-y-2">
                {image.image_type && (
                  <div className="font-semibold flex items-center gap-2">
                    {image.image_type}
                    {analyzing === image.id && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                  </div>
                )}
                {image.notes && (
                  <p className="text-sm text-muted-foreground">{image.notes}</p>
                )}
                {image.analysis_result?.analysis && (
                  <div className="mt-3 p-3 bg-accent/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <span className="font-semibold text-sm">{t('analysis')}</span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{image.analysis_result.analysis}</p>
                  </div>
                )}
                {!image.analysis_result && analyzing !== image.id && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => analyzeImage(image.id, image.path, image.image_type || 'unknown')}
                    className="w-full mt-2"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Analyze Image
                  </Button>
                )}
                <p className="text-xs text-muted-foreground">
                  {t('uploadedOn')} {new Date(image.created_at).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default HealthImages;

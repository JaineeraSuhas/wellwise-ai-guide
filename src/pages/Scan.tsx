import { useEffect, useState } from "react";
import Page from "@/components/Page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

// Shrinking the photo makes the upload quick, and redrawing it drops location and camera details.
async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not read that photo."))), "image/jpeg", 0.85),
  );
}

const Scan = () => {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ analysis: string; disclaimer: string } | null>(null);
  const [error, setError] = useState("");
  const { language, t } = useLanguage();

  useEffect(() => {
    api<{ ai: boolean }>("/api/health").then((d) => setAvailable(d.ai)).catch(() => setAvailable(false));
  }, []);
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const analyse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const form = new FormData();
      form.append("image", await shrink(file), "photo.jpg");
      form.append("note", note);
      form.append("language", language);
      setResult(await api("/api/scan", form));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page title="Photo scan" intro="Get a plain description of a visible concern, such as a rash or a small wound.">
      <Card className="p-6">
        {available === false && <p className="mb-4 text-destructive">Photo scanning is not set up on this server yet.</p>}
        <form onSubmit={analyse} className="space-y-4">
          <Input type="file" accept="image/*" required aria-label="Photo" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setResult(null); setConsent(false); }} />
          {preview && <img src={preview} alt="Your selected photo" className="max-h-64 rounded-lg" />}
          <Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} aria-label="Note" placeholder="Optional: where is it, and since when?" />
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
            I agree that this photo is sent to Google Gemini for analysis. It does not show a face or an ID document.
          </label>
          <Button type="submit" disabled={!file || !consent || busy || !available}>{busy ? "Looking…" : t("Analyse photo")}</Button>
        </form>
        <div aria-live="polite" className="mt-4 space-y-2">
          {error && <p className="text-destructive">{error}</p>}
          {result && (
            <>
              <p className="whitespace-pre-wrap">{result.analysis}</p>
              <p className="text-sm text-muted-foreground">{result.disclaimer}</p>
            </>
          )}
        </div>
      </Card>
    </Page>
  );
};

export default Scan;

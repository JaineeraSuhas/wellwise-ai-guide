import { useState } from "react";
import Page from "@/components/Page";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { bmi, waistToHeight } from "@/lib/checks";

const Bmi = () => {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [waist, setWaist] = useState("");

  const h = Number(height), w = Number(weight), c = Number(waist);
  const validHeight = h >= 120 && h <= 230;
  const result = validHeight && w >= 30 && w <= 250 ? bmi(w, h) : null;
  const shape = validHeight && c >= 40 && c <= 200 ? waistToHeight(c, h) : null;

  const field = (label: string, value: string, set: (v: string) => void) => (
    <label className="space-y-1 text-sm">
      <span>{label}</span>
      <Input type="number" inputMode="decimal" value={value} onChange={(e) => set(e.target.value)} />
    </label>
  );

  return (
    <Page title="Body mass index (BMI)" intro="For adults. Not for children or pregnancy, and it can mislead for very muscular people.">
      <Card className="grid gap-3 p-6 sm:grid-cols-3">
        {field("Height (cm)", height, setHeight)}
        {field("Weight (kg)", weight, setWeight)}
        {field("Waist (cm), optional", waist, setWaist)}
      </Card>
      <div aria-live="polite" className="space-y-3">
        {!result && <p className="text-muted-foreground">Enter your height (120 to 230 cm) and weight (30 to 250 kg).</p>}
        {result && (
          <Card className="space-y-2 p-6">
            <p className="text-3xl font-bold">BMI {result.value}</p>
            <p><strong>{result.asian}</strong> by the cut-offs used for Indians (overweight from 23, obese from 25).</p>
            <p className="text-muted-foreground">By the WHO international cut-offs (25 and 30): {result.who}.</p>
            <p>A healthy weight for your height is about <strong>{result.healthyKg[0]} to {result.healthyKg[1]} kg</strong>.</p>
          </Card>
        )}
        {shape && (
          <Card className="p-6">
            <p className="text-xl font-bold">Waist-to-height ratio {shape.value}: {shape.band}</p>
            <p className="text-muted-foreground">A simple guide: keep your waist under half your height.</p>
          </Card>
        )}
        {result && result.asian !== "Healthy" && (
          <p>A doctor or dietitian can help you plan a safe change. Avoid crash diets.</p>
        )}
      </div>
    </Page>
  );
};

export default Bmi;

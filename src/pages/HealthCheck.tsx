import { useState } from "react";
import Page from "@/components/Page";
import ProfileBar from "@/components/ProfileBar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useStored } from "@/lib/storage";
import { useLanguage } from "@/lib/i18n";
import { dataKey, isChild, useProfiles } from "@/lib/profiles";

const yesNo: [string, number][] = [["No", 0], ["Yes", 1]];
const FIELDS: { name: string; label: string; options?: [string, number][] }[] = [
  { name: "age_years", label: "Age (years)" },
  { name: "height_cm", label: "Height (cm)" },
  { name: "weight_kg", label: "Weight (kg)" },
  { name: "Sex", label: "Sex", options: [["Female", 0], ["Male", 1]] },
  { name: "GenHlth", label: "General health", options: [["Excellent", 1], ["Very good", 2], ["Good", 3], ["Fair", 4], ["Poor", 5]] },
  { name: "HighBP", label: "High blood pressure", options: yesNo },
  { name: "HighChol", label: "High cholesterol", options: yesNo },
  { name: "CholCheck", label: "Cholesterol checked in last 5 years", options: yesNo },
  { name: "Smoker", label: "Smoked 100+ cigarettes ever", options: yesNo },
  { name: "Stroke", label: "Had a stroke", options: yesNo },
  { name: "HeartDiseaseorAttack", label: "Heart disease or attack", options: yesNo },
  { name: "PhysActivity", label: "Exercised in last 30 days", options: yesNo },
  { name: "Fruits", label: "Eat fruit daily", options: yesNo },
  { name: "Veggies", label: "Eat vegetables daily", options: yesNo },
  { name: "HvyAlcoholConsump", label: "Heavy drinking", options: yesNo },
  { name: "DiffWalk", label: "Difficulty walking or climbing stairs", options: yesNo },
  { name: "MentHlth", label: "Bad mental health days (last 30)" },
  { name: "PhysHlth", label: "Bad physical health days (last 30)" },
];

interface Risk {
  risk_percent: number;
  bmi: number;
  flagged: boolean;
  what_if: { change: string; risk_percent: number }[];
  disclaimer: string;
}

const HealthCheck = () => {
  const { t } = useLanguage();
  const { current } = useProfiles();
  const [risk, setRisk] = useState<Risk | null>(null);
  const [riskError, setRiskError] = useState("");
  const [history, setHistory] = useStored<{ date: string; percent: number }[]>(dataKey("risk", current.id), []);

  const assess = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRiskError("");
    setRisk(null);
    if (isChild(current)) return setRiskError("This model is for adults only.");
    try {
      const result = await api<Risk>("/api/assess", Object.fromEntries(new FormData(e.currentTarget)));
      setRisk(result);
      setHistory([...history, { date: new Date().toISOString(), percent: result.risk_percent }].slice(-10));
    } catch (error) {
      setRiskError((error as Error).message);
    }
  };

  return (
    <Page title="Diabetes risk check" intro="A model's estimate from your answers. It is not a diagnosis.">
      <ProfileBar />
      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-4">Diabetes risk estimate</h2>
        <form onSubmit={assess} className="grid gap-3 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <label key={field.name} className="text-sm space-y-1">
              <span>{field.label}</span>
              {field.options ? (
                <select name={field.name} required defaultValue="" className="w-full h-10 rounded-md border border-input bg-background px-3">
                  <option value="" disabled>Choose</option>
                  {field.options.map(([text, value]) => (
                    <option key={value} value={value}>{text}</option>
                  ))}
                </select>
              ) : (
                <Input name={field.name} type="number" step="any" required />
              )}
            </label>
          ))}
          <Button type="submit" className="sm:col-span-2">{t("Check my risk")}</Button>
        </form>
        <div aria-live="polite" className="mt-4">
          {riskError && <p className="text-destructive">{riskError}</p>}
          {risk && (
            <div className="space-y-2">
              <p className="text-2xl font-bold">{`${risk.risk_percent}% estimated risk (BMI ${risk.bmi})`}</p>
              <p>{risk.flagged ? "Higher than usual. Consider a blood sugar test." : "Below the flag level."}</p>
              {risk.what_if.length > 0 && (
                <>
                  <p className="font-semibold">The model associates these with lower risk:</p>
                  <ul className="list-disc pl-5">
                    {risk.what_if.map((c) => <li key={c.change}>{c.change}: {c.risk_percent}%</li>)}
                  </ul>
                </>
              )}
              <p className="text-sm text-muted-foreground">{risk.disclaimer}</p>
            </div>
          )}
        </div>
      </Card>

      {history.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-3">Your last results</h2>
          {history.map((h) => (
            <div key={h.date} className="flex items-center gap-3 text-sm">
              <span className="w-24">{new Date(h.date).toLocaleDateString()}</span>
              <div className="h-2 flex-1 rounded bg-muted">
                <div className="h-2 rounded bg-primary" style={{ width: `${h.percent}%` }} />
              </div>
              <span className="w-12 text-right">{h.percent}%</span>
            </div>
          ))}
          <Button variant="ghost" size="sm" className="mt-2" onClick={() => setHistory([])}>Clear history</Button>
        </Card>
      )}
    </Page>
  );
};

export default HealthCheck;

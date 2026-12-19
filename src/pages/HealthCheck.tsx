import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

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

interface Answer {
  urgent: string | null;
  answer: string | null;
  sources: { topic: string; section: string; text: string; url: string }[];
}

async function send<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Error("Could not reach the health service.");
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
  return data;
}

const HealthCheck = () => {
  const [risk, setRisk] = useState<Risk | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [question, setQuestion] = useState("");
  const [riskError, setRiskError] = useState("");
  const [askError, setAskError] = useState("");
  const [busy, setBusy] = useState(false);

  const assess = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRiskError("");
    setRisk(null);
    try {
      setRisk(await send<Risk>("/api/assess", Object.fromEntries(new FormData(e.currentTarget))));
    } catch (error) {
      setRiskError((error as Error).message);
    }
  };

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    setAskError("");
    setAnswer(null);
    setBusy(true);
    try {
      setAnswer(await send<Answer>("/api/ask", { question }));
    } catch (error) {
      setAskError((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="container mx-auto max-w-3xl px-4 py-10 space-y-8">
      <div>
        <Link to="/" className="text-primary hover:underline">← HealthFit AI</Link>
        <h1 className="text-4xl font-bold mt-2">Health Check</h1>
        <p className="text-muted-foreground">General information, not a diagnosis.</p>
      </div>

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
          <Button type="submit" className="sm:col-span-2">Check my risk</Button>
        </form>
        <div aria-live="polite" className="mt-4">
          {riskError && <p className="text-destructive">{riskError}</p>}
          {risk && (
            <div className="space-y-2">
              <p className="text-2xl font-bold">{risk.risk_percent}% estimated risk (BMI {risk.bmi})</p>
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

      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-4">Ask, with WHO sources</h2>
        <form onSubmit={ask} className="flex gap-2">
          <Input value={question} onChange={(e) => setQuestion(e.target.value)} minLength={3} maxLength={500} required
            aria-label="Health question" placeholder="How much salt should I eat?" />
          <Button type="submit" disabled={busy}>{busy ? "Searching…" : "Ask"}</Button>
        </form>
        <div aria-live="polite" className="mt-4 space-y-3">
          {askError && <p className="text-destructive">{askError}</p>}
          {answer?.urgent && <p className="font-bold text-destructive">{answer.urgent}</p>}
          {answer?.answer && <p className="whitespace-pre-wrap">{answer.answer}</p>}
          {answer && answer.sources.length === 0 && <p>No matching fact sheet was found.</p>}
          {answer?.sources.map((source, i) => (
            <div key={i} className="border-l-4 border-primary/40 pl-3">
              <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                [{i + 1}] WHO: {source.topic}, {source.section}
              </a>
              <p className="text-sm text-muted-foreground">{source.text}</p>
            </div>
          ))}
        </div>
      </Card>
    </main>
  );
};

export default HealthCheck;

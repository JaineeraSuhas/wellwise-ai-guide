import { useState } from "react";
import { Link } from "react-router-dom";
import Page from "@/components/Page";
import ProfileBar from "@/components/ProfileBar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { bloodPressure, bloodSugar, Level, oxygen, pulse, Result, SOURCES, temperature, worst } from "@/lib/checks";
import { useStored } from "@/lib/storage";
import { useLanguage } from "@/lib/i18n";
import { dataKey, isChild, useProfiles } from "@/lib/profiles";

const WARNING_SIGNS = [
  "Chest pain or pressure",
  "Difficulty breathing",
  "Face drooping, arm weakness or slurred speech",
  "Fainting, confusion or hard to wake",
  "Heavy bleeding",
  "Thoughts of harming yourself",
];

const STYLE: Record<Level, [string, string]> = {
  ok: ["Looks fine", "border-green-600 text-green-700 print:text-black"],
  watch: ["Keep an eye on it", "border-yellow-600 text-yellow-800 print:text-black"],
  doctor: ["See a doctor", "border-orange-600 text-orange-700 print:text-black"],
  emergency: ["Urgent: get help now", "border-red-600 text-red-700 print:text-black"],
};

interface Saved { date: string; level: Level; results: Result[] }

const Checkup = () => {
  const { t } = useLanguage();
  const { current } = useProfiles();
  const child = isChild(current);
  const [results, setResults] = useState<Result[] | null>(null);
  const [signs, setSigns] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [history, setHistory] = useStored<Saved[]>(dataKey("checkups", current.id), []);

  const check = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const read = (name: string) => (form.get(name) ? Number(form.get(name)) : null);
    const [upper, lower, sugar, spo2, beats, temp] = ["upper", "lower", "sugar", "spo2", "pulse", "temp"].map(read);
    const found: Result[] = [];
    setResults(null);
    const warning: Result = { name: "Warning signs", value: signs.join(", "), level: "emergency", advice: "Do not wait for readings. Call 112 now or go to the nearest emergency department." };
    if (child) {
      // the ranges below are for adults and would mislead for a child
      setError(signs.length ? "" : "These ranges are for adults. For a child, ask a doctor about any reading that worries you.");
      return setResults(signs.length ? [warning] : null);
    }

    if ((upper === null) !== (lower === null)) return setError("Enter both blood pressure numbers.");
    if (upper !== null && lower !== null) {
      if (upper <= lower) return setError("The upper blood pressure number must be larger than the lower one.");
      found.push(bloodPressure(upper, lower));
    }
    if (sugar !== null) found.push(bloodSugar(sugar, form.get("meal") === "fasting"));
    if (spo2 !== null) found.push(oxygen(spo2));
    if (beats !== null) found.push(pulse(beats));
    if (temp !== null) {
      const unit = form.get("unit") === "C" ? "C" : "F";
      const [low, high] = unit === "C" ? [30, 45] : [86, 113];
      if (temp < low || temp > high) return setError(`Temperature in °${unit} should be between ${low} and ${high}.`);
      found.push(temperature(temp, unit));
    }
    if (signs.length) found.push(warning);
    if (!found.length) return setError("Enter at least one reading or tick a warning sign.");

    setError("");
    setResults(found);
    setHistory([{ date: new Date().toISOString(), level: worst(found), results: found }, ...history].slice(0, 20));
  };

  const field = (name: string, label: string, min: number, max: number, step = 1) => (
    <label className="space-y-1 text-sm">
      <span>{label}</span>
      <Input name={name} type="number" inputMode="decimal" min={min} max={max} step={step} />
    </label>
  );

  return (
    <Page title="Health checkup" intro="Enter whichever readings you have. For adults; not for children or pregnancy.">
      <ProfileBar />
      {child && <p className="text-destructive">{current.name} is under 18. Readings are not graded, because these ranges are for adults. Tick warning signs for urgent advice, and see a children's doctor.</p>}
      <Card className="p-6 print:hidden">
        <form onSubmit={check} className="space-y-4">
          <fieldset className="rounded-md border border-red-600/40 p-3 text-sm">
            <legend className="px-1 font-semibold">{t("Do you have any of these right now?")}</legend>
            {WARNING_SIGNS.map((sign) => (
              <label key={sign} className="flex items-center gap-2 py-0.5">
                <input type="checkbox" checked={signs.includes(sign)} onChange={(e) => setSigns(e.target.checked ? [...signs, sign] : signs.filter((s) => s !== sign))} />
                {t(sign)}
              </label>
            ))}
            {signs.length > 0 && <a href="tel:112" className="mt-2 inline-block font-bold text-red-700 print:text-black underline">{t("Call 112 now")}</a>}
          </fieldset>
          <div className="grid gap-3 sm:grid-cols-2">
            {field("upper", "Blood pressure, upper number", 50, 260)}
            {field("lower", "Blood pressure, lower number", 30, 180)}
            {field("sugar", "Blood sugar (mg/dL)", 20, 700)}
            <label className="space-y-1 text-sm">
              <span>When was the sugar measured?</span>
              <select name="meal" className="h-10 w-full rounded-md border border-input bg-background px-3">
                <option value="fasting">Fasting (no food for 8 hours)</option>
                <option value="after">About 2 hours after food</option>
              </select>
            </label>
            {field("spo2", "Oxygen level, SpO2 (%)", 50, 100)}
            {field("pulse", "Resting pulse (per minute)", 25, 250)}
            {field("temp", "Temperature", 30, 113, 0.1)}
            <label className="space-y-1 text-sm">
              <span>Temperature unit</span>
              <select name="unit" className="h-10 w-full rounded-md border border-input bg-background px-3">
                <option value="F">°F</option>
                <option value="C">°C</option>
              </select>
            </label>
          </div>
          {error && <p className="text-destructive">{error}</p>}
          <Button type="submit" className="w-full">{t("Check my readings")}</Button>
        </form>
      </Card>

      <div aria-live="polite" className="space-y-3">
        {results && (
          <>
            <Card className={`border-2 p-4 text-xl font-bold ${STYLE[worst(results)][1]}`}>
              {t(STYLE[worst(results)][0])}
              {worst(results) === "emergency" && <a href="tel:112" className="ml-3 underline">Call 112</a>}
            </Card>
            {results.map((r) => (
              <Card key={r.name} className={`border-l-4 p-4 ${STYLE[r.level][1]}`}>
                <p className="font-semibold">{r.name}: {r.value}</p>
                <p className="text-foreground">{r.advice}</p>
              </Card>
            ))}
            <div className="flex flex-wrap gap-2 print:hidden">
              <Button variant="outline" onClick={() => window.print()}>Print for my doctor</Button>
              <Button asChild variant="outline"><Link to="/tracker">Set a reminder to recheck</Link></Button>
              <Button asChild variant="outline"><Link to="/first-aid">First aid guide</Link></Button>
            </div>
          </>
        )}
      </div>

      {history.length > 0 && (
        <Card className="p-6">
          <h2 className="mb-3 text-xl font-semibold">Past checkups on this device</h2>
          {history.map((h) => (
            <details key={h.date} className="border-b border-border py-2 text-sm">
              <summary className="cursor-pointer">{new Date(h.date).toLocaleString()} · {t(STYLE[h.level][0])}</summary>
              <ul className="list-disc pl-5 pt-1">{h.results.map((r) => <li key={r.name}>{r.name}: {r.value}</li>)}</ul>
            </details>
          ))}
          <Button variant="ghost" size="sm" className="mt-2 print:hidden" onClick={() => window.confirm("Delete your checkup history?") && setHistory([])}>Delete history</Button>
        </Card>
      )}

      <details className="text-sm print:hidden">
        <summary className="cursor-pointer">Sources for these ranges</summary>
        <ul className="list-disc pl-5 pt-1">
          {SOURCES.map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className="text-primary underline">{name}</a></li>)}
        </ul>
      </details>
    </Page>
  );
};

export default Checkup;

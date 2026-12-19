// Guidance for adults checking their own readings. Sources are listed in SOURCES.
export type Level = "ok" | "watch" | "doctor" | "emergency";

export interface Result {
  name: string;
  value: string;
  level: Level;
  advice: string;
}

export const LEVELS: Level[] = ["ok", "watch", "doctor", "emergency"];

export const worst = (results: Result[]): Level =>
  results.reduce<Level>((top, r) => (LEVELS.indexOf(r.level) > LEVELS.indexOf(top) ? r.level : top), "ok");

export function bloodPressure(upper: number, lower: number): Result {
  const make = (level: Level, advice: string): Result => ({ name: "Blood pressure", value: `${upper}/${lower} mmHg`, level, advice });
  if (upper >= 180 || lower >= 120)
    return make("emergency", "Very high. Rest 5 minutes and measure again. If it stays this high, get medical care today. With chest pain, breathlessness, weakness or confusion, call 112 now.");
  if (upper >= 135 || lower >= 85)
    return make("doctor", "High for a home reading. Measure on a few more days and show the readings to a doctor.");
  if (upper < 90 || lower < 60)
    return make("watch", "Low. If you feel dizzy, faint or confused, sit or lie down and see a doctor.");
  if (upper >= 120 || lower >= 80)
    return make("watch", "A little above ideal. Less salt, regular activity and another check in a few weeks help.");
  return make("ok", "In the ideal range.");
}

export function bloodSugar(value: number, fasting: boolean): Result {
  const make = (level: Level, advice: string): Result => ({ name: fasting ? "Fasting sugar" : "Sugar 2 hours after food", value: `${value} mg/dL`, level, advice });
  if (value < 54)
    return make("emergency", "Very low. If awake and able to swallow, take fast sugar now (glucose or fruit juice). If drowsy or unconscious, give nothing by mouth and call 112.");
  if (value < 72)
    return make("doctor", "Low. Take fast sugar, check again after 10 to 15 minutes and repeat if still low. Then eat a snack and tell your doctor.");
  if (value >= 300)
    return make("doctor", "Very high. Contact a doctor today. With vomiting, deep breathing or drowsiness, call 112.");
  const [border, high] = fasting ? [100, 126] : [140, 200];
  if (value >= high) return make("doctor", "In the diabetes range. One home reading cannot diagnose it: ask a doctor for a lab test.");
  if (value >= border) return make("watch", "In the prediabetes range. Ask for a lab test, and work on food and activity.");
  return make("ok", "In the usual range.");
}

export function oxygen(value: number): Result {
  const make = (level: Level, advice: string): Result => ({ name: "Oxygen level", value: `${value}%`, level, advice });
  if (value <= 92) return make("emergency", "Low. Check the reading again at once. If it is still 92% or less, call 112.");
  if (value <= 94) return make("doctor", "Slightly low. Rest, check again, and contact a doctor today.");
  return make("ok", "Normal.");
}

export function pulse(value: number): Result {
  const make = (level: Level, advice: string): Result => ({ name: "Resting pulse", value: `${value} per minute`, level, advice });
  if (value < 50 || value > 120)
    return make("doctor", "Unusual at rest (fit people can be naturally low). Rest and recheck, then see a doctor. With chest pain or fainting, call 112.");
  if (value < 60 || value > 100) return make("watch", "Outside the usual 60 to 100. Recheck after 5 quiet minutes.");
  return make("ok", "In the usual range.");
}

export function temperature(value: number, unit: "C" | "F"): Result {
  const celsius = unit === "C" ? value : ((value - 32) * 5) / 9;
  const make = (level: Level, advice: string): Result => ({ name: "Temperature", value: `${value} °${unit}`, level, advice });
  if (celsius < 35) return make("emergency", "Very low body temperature. Warm the person and call 112.");
  if (celsius >= 40) return make("doctor", "Very high fever. Get medical care now. With confusion, a stiff neck or fits, call 112.");
  if (celsius >= 38) return make("watch", "Fever. Rest and drink fluids. See a doctor if it does not improve or gets worse.");
  return make("ok", "No fever.");
}

export function bmi(weightKg: number, heightCm: number) {
  const metres = heightCm / 100;
  const value = Math.round((weightKg / metres ** 2) * 10) / 10;
  const asian = value < 18.5 ? "Underweight" : value < 23 ? "Healthy" : value < 25 ? "Overweight" : "Obese";
  const who = value < 18.5 ? "Underweight" : value < 25 ? "Healthy" : value < 30 ? "Overweight" : "Obese";
  const healthyKg: [number, number] = [Math.round(18.5 * metres ** 2), Math.round(22.9 * metres ** 2)];
  return { value, asian, who, healthyKg };
}

export function waistToHeight(waistCm: number, heightCm: number) {
  const value = Math.round((waistCm / heightCm) * 100) / 100;
  const band = value < 0.4 ? "Below the usual range" : value < 0.5 ? "Healthy" : value < 0.6 ? "Increased health risk" : "High health risk";
  return { value, band };
}

export const SOURCES: [string, string][] = [
  ["NHS: high blood pressure", "https://www.nhs.uk/conditions/high-blood-pressure/"],
  ["NHS: low blood pressure", "https://www.nhs.uk/conditions/low-blood-pressure-hypotension/"],
  ["CDC: diabetes tests", "https://www.cdc.gov/diabetes/diabetes-testing/index.html"],
  ["NHS: low blood sugar", "https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/"],
  ["NHS: fever in adults", "https://www.nhs.uk/conditions/fever-in-adults/"],
  ["WHO: obesity and overweight", "https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight"],
  ["Indian consensus BMI cut-offs (review)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4555479"],
];

import { Link } from "react-router-dom";
import { Header } from "@/components/Page";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import SiteFooter from "@/components/SiteFooter";

// Tools grouped by what a person wants to do, each in plain words.
const GROUPS = [
  {
    title: "Check yourself",
    colour: "bg-brand",
    tools: [
      ["/checkup", "Health checkup", "Type your BP, sugar or temperature. See if you need a doctor.", "Start checkup"],
      ["/bmi", "Weight and BMI", "Is your weight healthy for your height?", "Find my BMI"],
      ["/check", "Diabetes risk", "Answer a few questions to see your risk.", "Check my risk"],
    ],
  },
  {
    title: "Get answers",
    colour: "bg-[#ea4335]",
    tools: [
      ["/chat", "Ask a question", "Type or speak. Answers come with WHO sources.", "Ask now"],
      ["/scan", "Scan a photo", "Show a rash or small wound and get a description.", "Add a photo"],
    ],
  },
  {
    title: "Stay safe",
    colour: "bg-[#34a853]",
    tools: [
      ["/first-aid", "First aid", "What to do in an emergency, step by step.", "See the steps"],
      ["/hospitals", "Find a hospital", "Open maps to find care near you.", "Open maps"],
      ["/tracker", "My reminders", "Medicines, vaccines and records, kept on your device.", "Open tracker"],
    ],
  },
];

const Index = () => {
  const { t } = useLanguage();
  return (
  <div className="min-h-screen">
    <Header />
    <main className="mx-auto max-w-5xl px-4 pb-10">
      <section className="relative py-16 text-center sm:py-24">
        <div aria-hidden className="glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-full" />
        <p className="label">{t("Free · No login · Open source")}</p>
        <h1 className="headline mx-auto max-w-3xl pt-6 text-5xl sm:text-7xl">{t("How are you feeling today?")}</h1>
        <p className="mx-auto max-w-xl pt-4 text-lg text-muted-foreground">
          {t("Pick what you need below. What you save stays on your device.")}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-8">
          <Button asChild size="lg"><Link to="/checkup">{t("Start a checkup")}</Link></Button>
          <Button asChild size="lg" variant="secondary"><Link to="/chat">{t("Ask a question")}</Link></Button>
        </div>
      </section>

      {GROUPS.map((group) => (
        <section key={group.title} className="pb-10">
          <h2 className="label flex items-center gap-2 pb-3">
            <span aria-hidden className={`h-2.5 w-2.5 ${group.colour}`} />
            {t(group.title)}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.tools.map(([to, name, text, action]) => (
              <Link key={to} to={to} className="group flex min-h-44 flex-col rounded-lg border bg-card p-5 transition-colors transition-shadow hover:border-brand hover:shadow-md focus-visible:border-brand">
                <span className="headline text-3xl">{t(name)}</span>
                <span className="pt-2 text-muted-foreground">{t(text)}</span>
                <span className="mt-auto pt-4 font-semibold text-brand">
                  {t(action)} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <SiteFooter />
    </main>
  </div>
  );
};

export default Index;

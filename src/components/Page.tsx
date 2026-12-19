import { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import SiteFooter from "@/components/SiteFooter";
import { Language, setLanguage, useLanguage } from "@/lib/i18n";

const LINKS = [
  ["/checkup", "Health checkup"],
  ["/bmi", "BMI"],
  ["/check", "Diabetes risk"],
  ["/chat", "Ask"],
  ["/scan", "Photo scan"],
  ["/first-aid", "First aid"],
  ["/hospitals", "Hospitals"],
  ["/tracker", "Reminders"],
];

export const Header = () => {
  const { language, t } = useLanguage();
  return (
  <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur print:hidden">
    <div className="mx-auto max-w-5xl px-4">
      <div className="flex items-center justify-between gap-3 py-3">
        <Link to="/" className="flex items-center gap-2 font-medium">
          <span aria-hidden className="flex gap-0.5">
            {["#4285f4", "#ea4335", "#fbbc04", "#34a853"].map((colour) => <span key={colour} className="h-2 w-2 rounded-full" style={{ background: colour }} />)}
          </span> HealthFit AI
        </Link>
        <div className="flex items-center gap-2">
          <select value={language} onChange={(e) => setLanguage(e.target.value as Language)} aria-label={t("Language")} className="h-9 rounded-full border border-input bg-background px-2 text-sm">
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="kn">ಕನ್ನಡ</option>
          </select>
          <a href="tel:112" className="rounded-full border border-red-600 px-4 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50">
            {t("Emergency? Call 112")}
          </a>
        </div>
      </div>
      {/* one row that scrolls sideways on a phone */}
      <div className="flex gap-1 overflow-x-auto pb-2 text-sm">
        {LINKS.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `whitespace-nowrap rounded-full px-4 py-2 ${isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            {t(label)}
          </NavLink>
        ))}
      </div>
    </div>
  </nav>
  );
};

const Page = ({ title, intro, children }: { title: string; intro: string; children: ReactNode }) => {
  const { t } = useLanguage();
  return (
  <div className="min-h-screen">
    <Header />
    <div aria-hidden className="glow pointer-events-none absolute inset-x-0 -z-10 h-72 print:hidden" />
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-10">
      <header className="pb-4 text-center">
        <h1 className="headline text-5xl">{t(title)}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t(intro)}</p>
      </header>
      {children}
      <SiteFooter />
    </main>
  </div>
  );
};

export default Page;

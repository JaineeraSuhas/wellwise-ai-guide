import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/i18n";
import { addProfile, removeProfile, selectProfile, useProfiles } from "@/lib/profiles";

const ProfileBar = () => {
  const { t } = useLanguage();
  const { profiles, current } = useProfiles();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [year, setYear] = useState("");

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addProfile(name.trim(), year ? Number(year) : undefined);
    setAdding(false);
    setName("");
    setYear("");
  };

  return (
    <Card className="space-y-3 p-4 print:border-0 print:p-0">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label className="flex items-center gap-2">
          {t("Profile")}
          <select value={current.id} onChange={(e) => selectProfile(e.target.value)} className="h-9 rounded-md border border-input bg-background px-2">
            {profiles.map((p) => <option key={p.id} value={p.id}>{p.id === "me" ? t(p.name) : p.name}</option>)}
          </select>
        </label>
        <span className="ml-auto flex gap-2 print:hidden">
          <Button variant="secondary" size="sm" onClick={() => setAdding(!adding)}>{t("Add family member")}</Button>
          {current.id !== "me" && (
            <Button variant="ghost" size="sm" onClick={() => window.confirm(`${current.name}: ${t("Delete this profile and everything saved for them?")}`) && removeProfile(current.id)}>
              Delete profile
            </Button>
          )}
        </span>
      </div>
      {adding && (
        <form onSubmit={add} className="grid gap-2 sm:grid-cols-[1fr_10rem_auto] print:hidden">
          <Input value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} aria-label="Name" placeholder="Name" />
          <Input value={year} onChange={(e) => setYear(e.target.value)} type="number" required min={1900} max={new Date().getFullYear()} aria-label="Birth year" placeholder="Birth year" />
          <Button type="submit">{t("Add")}</Button>
        </form>
      )}
    </Card>
  );
};

export default ProfileBar;

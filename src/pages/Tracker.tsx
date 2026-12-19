import { useEffect, useState } from "react";
import { Bell, CalendarPlus, Check, Trash2 } from "lucide-react";
import Page from "@/components/Page";
import ProfileBar from "@/components/ProfileBar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useStored } from "@/lib/storage";
import { useLanguage } from "@/lib/i18n";
import { dataKey, useProfiles } from "@/lib/profiles";

type Kind = "reminder" | "vaccine" | "record";
interface Item { id: string; kind: Kind; title: string; when: string; note: string; done: boolean }

const KINDS: [Kind, string][] = [["reminder", "Reminder"], ["vaccine", "Vaccination"], ["record", "Health record"]];

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

// A calendar file, so the phone or computer reminds the person even when this site is closed.
function addToCalendar(item: Item) {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const clean = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//HealthFit AI//EN", "BEGIN:VEVENT",
    `UID:${item.id}@healthfit`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(new Date(item.when))}`,
    `SUMMARY:${clean(item.title)}`, `DESCRIPTION:${clean(item.note)}`,
    "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", `DESCRIPTION:${clean(item.title)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"];
  download(`${item.title.slice(0, 40)}.ics`, lines.join("\r\n"), "text/calendar");
}

const Tracker = () => {
  const { t } = useLanguage();
  const { current } = useProfiles();
  const [items, setItems] = useStored<Item[]>(dataKey("items", current.id), []);
  const [kind, setKind] = useState<Kind>("reminder");
  const [title, setTitle] = useState("");
  const [when, setWhen] = useState("");
  const [note, setNote] = useState("");
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setItems([...items, { id, kind, title: title.trim(), when, note, done: false }]);
    setTitle("");
    setWhen("");
    setNote("");
  };
  const due = items.filter((i) => i.kind !== "record" && !i.done && new Date(i.when).getTime() <= now);
  const sorted = [...items].sort((a, b) => a.when.localeCompare(b.when));

  return (
    <Page title="My tracker" intro="Reminders, vaccinations and records, saved only in this browser.">
      {due.length > 0 && (
        <Card className="border-destructive p-4" role="alert">
          <p className="flex items-center gap-2 font-semibold"><Bell className="h-4 w-4" /> Due now</p>
          <ul className="list-disc pl-5">{due.map((i) => <li key={i.id}>{i.title}</li>)}</ul>
        </Card>
      )}
      <ProfileBar />
      <Card className="p-6">
        <form onSubmit={add} className="grid gap-3 sm:grid-cols-2">
          <select value={kind} onChange={(e) => setKind(e.target.value as Kind)} aria-label="Type" className="h-10 rounded-md border border-input bg-background px-3">
            {KINDS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={100} aria-label="Title" placeholder="Title" />
          <Input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} required aria-label="Date and time" />
          <Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} aria-label="Note" placeholder="Note (optional)" />
          <Button type="submit" className="sm:col-span-2">{t("Add")}</Button>
        </form>
      </Card>
      {sorted.length === 0 && <p className="text-muted-foreground">Nothing saved yet.</p>}
      {sorted.map((item) => (
        <Card key={item.id} className="flex items-center gap-3 p-4">
          <div className="mr-auto">
            <p className={item.done ? "line-through opacity-60" : "font-semibold"}>{item.title}</p>
            <p className="text-sm text-muted-foreground">
              {KINDS.find(([k]) => k === item.kind)?.[1]} · {new Date(item.when).toLocaleString()} {item.note && `· ${item.note}`}
            </p>
          </div>
          {item.kind !== "record" && (
            <>
              <Button variant="outline" size="icon" aria-label="Add to calendar" onClick={() => addToCalendar(current.id === "me" ? item : { ...item, title: `${current.name}: ${item.title}` })}><CalendarPlus className="h-4 w-4" /></Button>
              <Button variant="outline" size="icon" aria-label="Mark done" onClick={() => setItems(items.map((i) => (i.id === item.id ? { ...i, done: !i.done } : i)))}><Check className="h-4 w-4" /></Button>
            </>
          )}
          <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => setItems(items.filter((i) => i.id !== item.id))}><Trash2 className="h-4 w-4" /></Button>
        </Card>
      ))}
      {items.length > 0 && (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => download("healthfit-data.json", JSON.stringify(items, null, 2), "application/json")}>Export my data</Button>
          <Button variant="ghost" onClick={() => window.confirm(t("Delete everything saved in the tracker?")) && setItems([])}>Delete all</Button>
        </div>
      )}
    </Page>
  );
};

export default Tracker;

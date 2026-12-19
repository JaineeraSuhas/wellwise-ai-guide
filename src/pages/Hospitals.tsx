import { useState } from "react";
import { MapPin } from "lucide-react";
import Page from "@/components/Page";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const PLACES: [string, string][] = [
  ["Emergency hospitals", "emergency hospital"],
  ["Government hospitals", "government hospital"],
  ["Clinics and doctors", "clinic"],
  ["Children's hospitals", "children's hospital"],
  ["Pharmacies", "pharmacy"],
  ["Diagnostic labs", "diagnostic lab"],
];

// A plain Google Maps search link: no key, and this site never receives your location.
export const mapsLink = (place: string, area: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place} near ${area.trim() || "me"}`)}`;

const Hospitals = () => {
  const [area, setArea] = useState("");

  return (
    <Page title="Hospitals near you" intro="Opens Google Maps. Allow location there, or type your area below.">
      <Card className="border-red-600 p-4">
        <p className="font-semibold">In an emergency, do not search first. <a href="tel:112" className="text-red-700 underline">Call 112</a> or <a href="tel:108" className="text-red-700 underline">108</a>.</p>
      </Card>
      <Input value={area} onChange={(e) => setArea(e.target.value)} maxLength={80} aria-label="Area or city" placeholder="Area or city (optional), e.g. Jayanagar, Bengaluru" />
      <div className="grid gap-3 sm:grid-cols-2">
        {PLACES.map(([label, place]) => (
          <a key={place} href={mapsLink(place, area)} target="_blank" rel="noopener noreferrer">
            <Card className="flex items-center gap-3 p-5 transition-colors hover:border-brand">
              <MapPin className="h-5 w-5 text-brand" />
              <span className="font-medium">{label}</span>
            </Card>
          </a>
        ))}
      </div>
    </Page>
  );
};

export default Hospitals;

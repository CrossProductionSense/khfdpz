import eventsJson from "@/data/events.json";
import firmsJson from "@/data/firms.json";
import locationsJson from "@/data/locations.json";
import type { Firm, Location, QuantEvent, RawEvent, RegionId } from "./types";

const firms = firmsJson as Firm[];
const locations = locationsJson as Record<string, Location>;
const rawEvents = eventsJson as RawEvent[];

const firmsById = new Map(firms.map((f) => [f.id, f]));

const UNKNOWN_LOCATION: Location = {
  city: "Location TBC",
  country: "Unknown",
  countryCode: "XX",
  region: "virtual",
  flag: "📍",
};

function resolve(raw: RawEvent): QuantEvent {
  const firm = firmsById.get(raw.firmId);
  if (!firm) throw new Error(`Event "${raw.id}" references unknown firm "${raw.firmId}"`);

  const resolved = raw.locations.map((code) => locations[code] ?? UNKNOWN_LOCATION);
  const regions = [...new Set(resolved.map((l) => l.region))] as RegionId[];
  const countries = [...new Set(resolved.map((l) => l.country))];

  return { ...raw, firm, locations: resolved, regions, countries };
}

export const allFirms: Firm[] = [...firms].sort((a, b) => a.name.localeCompare(b.name));

export const allEvents: QuantEvent[] = rawEvents
  .map(resolve)
  .sort((a, b) => a.startDate.localeCompare(b.startDate));

/** Every country that appears in the dataset, alphabetically, with its flag. */
export const allCountries: { name: string; flag: string; count: number }[] = (() => {
  const counts = new Map<string, { flag: string; count: number }>();
  for (const event of allEvents) {
    for (const location of event.locations) {
      const existing = counts.get(location.country);
      if (existing) existing.count += 1;
      else counts.set(location.country, { flag: location.flag, count: 1 });
    }
  }
  return [...counts.entries()]
    .map(([name, { flag, count }]) => ({ name, flag, count }))
    .sort((a, b) => a.name.localeCompare(b.name));
})();

export const datasetMeta = {
  events: allEvents.length,
  firms: allFirms.length,
  countries: allCountries.filter((c) => c.name !== "Virtual / Global").length,
  lastUpdated: allEvents.reduce((latest, e) => (e.lastVerified > latest ? e.lastVerified : latest), ""),
};

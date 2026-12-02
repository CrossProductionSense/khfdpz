// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import type { EligibilityLevel, EventType, QuantEvent, RegionId } from "./types";

export type SortKey = "date-asc" | "date-desc" | "deadline" | "firm";

export interface Filters {
  q: string;
  regions: RegionId[];
  countries: string[];
  eligibility: EligibilityLevel[];
  types: EventType[];
  firms: string[];
  showPast: boolean;
  openOnly: boolean;
  sort: SortKey;
}

export const EMPTY_FILTERS: Filters = {
  q: "",
  regions: [],
  countries: [],
  eligibility: [],
  types: [],
  firms: [],
  showPast: false,
  openOnly: false,
  sort: "date-asc",
};

export function activeFilterCount(f: Filters): number {
  return (
    (f.q ? 1 : 0) +
    f.regions.length +
    f.countries.length +
    f.eligibility.length +
    f.types.length +
    f.firms.length +
    (f.showPast ? 1 : 0) +
    (f.openOnly ? 1 : 0)
  );
}

/** `YYYY-MM-DD` for "today" in the viewer's own timezone — string compare keeps this timezone-safe. */
export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = `${now.getMonth() + 1}`.padStart(2, "0");
  const d = `${now.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isPast(event: QuantEvent, today: string): boolean {
  return event.endDate < today;
}

export function deadlineHasPassed(event: QuantEvent, today: string): boolean {
  return event.applicationDeadline !== null && event.applicationDeadline < today;
}

export function daysUntil(iso: string, today: string): number {
  const a = Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
  const b = Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10));
  return Math.round((a - b) / 86_400_000);
}

function matchesQuery(event: QuantEvent, q: string): boolean {
  const haystack = [
    event.name,
    event.firm.name,
    event.description,
    event.eligibilityNote,
    event.type,
    ...event.tags,
    ...event.locations.flatMap((l) => [l.city, l.country]),
  ]
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

export function applyFilters(events: QuantEvent[], f: Filters, today: string): QuantEvent[] {
  const filtered = events.filter((event) => {
    if (!f.showPast && isPast(event, today)) return false;
    if (f.openOnly && deadlineHasPassed(event, today)) return false;
    if (f.q && !matchesQuery(event, f.q)) return false;
    if (f.regions.length && !event.regions.some((r) => f.regions.includes(r))) return false;
    if (f.countries.length && !event.countries.some((c) => f.countries.includes(c))) return false;
    if (f.eligibility.length && !event.eligibility.some((e) => f.eligibility.includes(e))) return false;
    if (f.types.length && !f.types.includes(event.type)) return false;
    if (f.firms.length && !f.firms.includes(event.firmId)) return false;
    return true;
  });

  const far = "9999-12-31";
  const sorters: Record<SortKey, (a: QuantEvent, b: QuantEvent) => number> = {
    "date-asc": (a, b) => a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name),
    "date-desc": (a, b) => b.startDate.localeCompare(a.startDate) || a.name.localeCompare(b.name),
    deadline: (a, b) =>
      (a.applicationDeadline ?? far).localeCompare(b.applicationDeadline ?? far) ||
      a.startDate.localeCompare(b.startDate),
    firm: (a, b) => a.firm.name.localeCompare(b.firm.name) || a.startDate.localeCompare(b.startDate),
  };

  return filtered.sort(sorters[f.sort]);
}

/* ---------------------------------------------------------------- URL state */

const LIST_KEYS = ["regions", "countries", "eligibility", "types", "firms"] as const;

export function filtersToParams(f: Filters): URLSearchParams {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  for (const key of LIST_KEYS) {
    const values = f[key] as string[];
    if (values.length) params.set(key === "eligibility" ? "level" : key, values.join(","));
  }
  if (f.showPast) params.set("past", "1");
  if (f.openOnly) params.set("open", "1");
  if (f.sort !== EMPTY_FILTERS.sort) params.set("sort", f.sort);
  return params;
}

export function filtersFromParams(params: URLSearchParams): Filters {
  const list = (key: string) => (params.get(key)?.split(",").filter(Boolean) ?? []) as string[];
  const sort = params.get("sort");
  return {
    q: params.get("q") ?? "",
    regions: list("regions") as RegionId[],
    countries: list("countries"),
    eligibility: list("level") as EligibilityLevel[],
    types: list("types") as EventType[],
    firms: list("firms"),
    showPast: params.get("past") === "1",
    openOnly: params.get("open") === "1",
    sort: (["date-asc", "date-desc", "deadline", "firm"] as SortKey[]).includes(sort as SortKey)
      ? (sort as SortKey)
      : "date-asc",
  };
}

/* ------------------------------------------------------------- formatting */

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Formats a date range without ever constructing a Date, so SSR and the client always agree. */
export function formatRange(startDate: string, endDate: string): string {
  const [sy, sm, sd] = startDate.split("-").map(Number);
  const [ey, em, ed] = endDate.split("-").map(Number);
  const start = `${sd} ${MONTHS[sm - 1]}`;
  if (startDate === endDate) return `${start} ${sy}`;
  if (sy === ey && sm === em) return `${sd}–${ed} ${MONTHS[sm - 1]} ${sy}`;
  if (sy === ey) return `${start} – ${ed} ${MONTHS[em - 1]} ${ey}`;
  return `${start} ${sy} – ${ed} ${MONTHS[em - 1]} ${ey}`;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

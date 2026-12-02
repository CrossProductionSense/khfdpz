// free signals: https://194-242-56-10.sslip.io/m/gh
import type { DateStatus, EligibilityLevel, EventType, FirmCategory, RegionId } from "./types";

export const REGIONS: { id: RegionId; label: string; short: string; blurb: string }[] = [
  { id: "north-america", label: "North America", short: "N. America", blurb: "US, Canada & Mexico" },
  { id: "uk-ireland", label: "UK & Ireland", short: "UK/IE", blurb: "Outside the Schengen Area" },
  { id: "schengen", label: "Schengen Area", short: "Schengen", blurb: "Free movement across 29 European states" },
  { id: "europe-other", label: "Rest of Europe", short: "Europe+", blurb: "Non-Schengen European locations" },
  { id: "middle-east-africa", label: "Middle East & Africa", short: "MEA", blurb: "UAE, Israel & Africa" },
  { id: "asia", label: "Asia", short: "Asia", blurb: "APAC excluding Australia & NZ" },
  { id: "oceania", label: "Australia & NZ", short: "Oceania", blurb: "Australia and New Zealand" },
  { id: "latin-america", label: "Latin America", short: "LatAm", blurb: "Central & South America" },
  { id: "virtual", label: "Virtual / Global", short: "Virtual", blurb: "Online, open from anywhere" },
];

export const ELIGIBILITY: {
  id: EligibilityLevel;
  label: string;
  short: string;
  blurb: string;
}[] = [
  {
    id: "pre-university",
    label: "Pre-university",
    short: "Pre-uni",
    blurb: "High school students and incoming first-years",
  },
  {
    id: "undergraduate",
    label: "Undergraduate",
    short: "Bachelors",
    blurb: "Anyone working towards a bachelors degree",
  },
  { id: "masters", label: "Masters", short: "Masters", blurb: "Taught and research masters students" },
  {
    id: "phd-postdoc",
    label: "PhD / Postdoc",
    short: "PhD",
    blurb: "Doctoral candidates and postdoctoral researchers",
  },
  {
    id: "professional",
    label: "Experienced",
    short: "Professional",
    blurb: "Working professionals and experienced hires",
  },
];

export const EVENT_TYPES: { id: EventType; label: string; icon: string }[] = [
  { id: "insight-day", label: "Insight / discovery day", icon: "◈" },
  { id: "competition", label: "Competition", icon: "◆" },
  { id: "hackathon", label: "Hackathon / datathon", icon: "▲" },
  { id: "workshop", label: "Workshop / bootcamp", icon: "■" },
  { id: "conference", label: "Conference / talk", icon: "●" },
  { id: "networking", label: "Networking", icon: "◉" },
  { id: "fellowship", label: "Fellowship / prize", icon: "★" },
  { id: "summer-program", label: "Summer program", icon: "☀" },
  { id: "info-session", label: "Info session", icon: "▸" },
  { id: "career-fair", label: "Career fair", icon: "▪" },
];

export const FIRM_CATEGORIES: { id: FirmCategory; label: string }[] = [
  { id: "market-maker", label: "Market maker" },
  { id: "prop-trading", label: "Prop trading" },
  { id: "hedge-fund", label: "Hedge fund" },
  { id: "quant-fund", label: "Quant fund" },
  { id: "quant-asset-manager", label: "Quant asset manager" },
];

export const DATE_STATUS: Record<DateStatus, { label: string; hint: string }> = {
  confirmed: {
    label: "Confirmed",
    hint: "Date published by the firm and verified against their site.",
  },
  expected: {
    label: "Expected",
    hint: "Based on the firm's usual cycle — confirm the exact date on their page before planning around it.",
  },
  rolling: {
    label: "Rolling",
    hint: "Runs continuously or opens on a rolling basis; the date shown is indicative.",
  },
};

export const regionLabel = (id: RegionId) => REGIONS.find((r) => r.id === id)?.label ?? id;
export const regionShort = (id: RegionId) => REGIONS.find((r) => r.id === id)?.short ?? id;
export const eligibilityLabel = (id: EligibilityLevel) => ELIGIBILITY.find((e) => e.id === id)?.label ?? id;
export const eligibilityShort = (id: EligibilityLevel) => ELIGIBILITY.find((e) => e.id === id)?.short ?? id;
export const eventTypeLabel = (id: EventType) => EVENT_TYPES.find((t) => t.id === id)?.label ?? id;
export const eventTypeIcon = (id: EventType) => EVENT_TYPES.find((t) => t.id === id)?.icon ?? "◆";

// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
export type RegionId =
  | "north-america"
  | "latin-america"
  | "uk-ireland"
  | "schengen"
  | "europe-other"
  | "middle-east-africa"
  | "asia"
  | "oceania"
  | "virtual";

export type EligibilityLevel =
  | "pre-university"
  | "undergraduate"
  | "masters"
  | "phd-postdoc"
  | "professional";

export type EventType =
  | "insight-day"
  | "competition"
  | "hackathon"
  | "workshop"
  | "conference"
  | "networking"
  | "fellowship"
  | "summer-program"
  | "info-session"
  | "career-fair";

export type DateStatus = "confirmed" | "expected" | "rolling";

export type FirmCategory =
  | "market-maker"
  | "prop-trading"
  | "hedge-fund"
  | "quant-fund"
  | "quant-asset-manager";

export interface Firm {
  id: string;
  name: string;
  category: FirmCategory;
  hq: string;
  color: string;
  website: string;
  eventsUrl: string;
}

export interface Location {
  city: string;
  country: string;
  countryCode: string;
  region: RegionId;
  flag: string;
}

/** An event exactly as stored in `data/events.json`. */
export interface RawEvent {
  id: string;
  firmId: string;
  name: string;
  type: EventType;
  description: string;
  url: string;
  startDate: string;
  endDate: string;
  dateStatus: DateStatus;
  applicationDeadline: string | null;
  locations: string[];
  eligibility: EligibilityLevel[];
  eligibilityNote: string;
  tags: string[];
  lastVerified: string;
}

/** An event with its firm and locations resolved, ready to render. */
export interface QuantEvent extends Omit<RawEvent, "locations"> {
  firm: Firm;
  locations: Location[];
  regions: RegionId[];
  countries: string[];
}

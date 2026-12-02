#!/usr/bin/env node
/**
 * Validates data/events.json against data/firms.json and data/locations.json.
 * Run with `npm run validate` — CI runs it on every push and pull request.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => JSON.parse(readFileSync(join(root, "data", file), "utf8"));

const events = read("events.json");
const firms = read("firms.json");
const locations = read("locations.json");

const REGIONS = new Set([
  "north-america", "latin-america", "uk-ireland", "schengen", "europe-other",
  "middle-east-africa", "asia", "oceania", "virtual",
]);
const ELIGIBILITY = new Set(["pre-university", "undergraduate", "masters", "phd-postdoc", "professional"]);
const TYPES = new Set([
  "insight-day", "competition", "hackathon", "workshop", "conference",
  "networking", "fellowship", "summer-program", "info-session", "career-fair",
]);
const DATE_STATUS = new Set(["confirmed", "expected", "rolling"]);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const spanDays = (event) =>
  Math.round((Date.parse(event.endDate) - Date.parse(event.startDate)) / 86_400_000);

const errors = [];
const warnings = [];
const fail = (id, message) => errors.push(`${id}: ${message}`);
const warn = (id, message) => warnings.push(`${id}: ${message}`);

const firmIds = new Set(firms.map((f) => f.id));
const locationIds = new Set(Object.keys(locations));

for (const [code, location] of Object.entries(locations)) {
  if (!REGIONS.has(location.region)) fail(`location ${code}`, `unknown region "${location.region}"`);
  for (const field of ["city", "country", "countryCode", "flag"]) {
    if (!location[field]) fail(`location ${code}`, `missing "${field}"`);
  }
}

const seenFirmIds = new Set();
for (const firm of firms) {
  if (seenFirmIds.has(firm.id)) fail(`firm ${firm.id}`, "duplicate id");
  seenFirmIds.add(firm.id);
  for (const field of ["name", "category", "hq", "color", "website", "eventsUrl"]) {
    if (!firm[field]) fail(`firm ${firm.id}`, `missing "${field}"`);
  }
  if (!/^#[0-9a-f]{6}$/i.test(firm.color)) fail(`firm ${firm.id}`, `color must be a #rrggbb hex value`);
}

const seenEventIds = new Set();
const usedFirms = new Set();

for (const event of events) {
  const id = `event ${event.id ?? "<missing id>"}`;

  if (!event.id) fail(id, "missing id");
  else if (seenEventIds.has(event.id)) fail(id, "duplicate id");
  seenEventIds.add(event.id);

  for (const field of ["name", "description", "url", "eligibilityNote"]) {
    if (!event[field]) fail(id, `missing "${field}"`);
  }

  if (!firmIds.has(event.firmId)) fail(id, `unknown firmId "${event.firmId}"`);
  else usedFirms.add(event.firmId);

  if (!TYPES.has(event.type)) fail(id, `unknown type "${event.type}"`);
  if (!DATE_STATUS.has(event.dateStatus)) fail(id, `unknown dateStatus "${event.dateStatus}"`);

  for (const field of ["startDate", "endDate", "lastVerified"]) {
    if (!ISO_DATE.test(event[field] ?? "")) fail(id, `"${field}" must be YYYY-MM-DD`);
  }
  if (event.endDate < event.startDate) fail(id, "endDate is before startDate");

  if (event.applicationDeadline !== null) {
    if (!ISO_DATE.test(event.applicationDeadline ?? "")) {
      fail(id, "applicationDeadline must be YYYY-MM-DD or null");
    } else if (event.applicationDeadline > event.endDate) {
      warn(id, "application deadline falls after the event ends");
    } else if (event.applicationDeadline > event.startDate && spanDays(event) <= 30) {
      // Long-running competitions legitimately keep registration open mid-window;
      // a short event with a deadline past its start date is a data-entry slip.
      warn(id, "application deadline falls after the event starts");
    }
  }

  if (!Array.isArray(event.locations) || event.locations.length === 0) {
    fail(id, "needs at least one location");
  } else {
    for (const code of event.locations) {
      if (!locationIds.has(code)) fail(id, `unknown location "${code}"`);
    }
  }

  if (!Array.isArray(event.eligibility) || event.eligibility.length === 0) {
    fail(id, "needs at least one eligibility level");
  } else {
    for (const level of event.eligibility) {
      if (!ELIGIBILITY.has(level)) fail(id, `unknown eligibility "${level}"`);
    }
  }

  if (!Array.isArray(event.tags)) fail(id, "tags must be an array");
  if (!/^https:\/\//.test(event.url ?? "")) fail(id, "url must be https");
}

for (const firm of firms) {
  if (!usedFirms.has(firm.id)) warn(`firm ${firm.id}`, "has no events");
}

for (const message of warnings) console.warn(`warn  ${message}`);
for (const message of errors) console.error(`error ${message}`);

console.log(
  `\n${events.length} events · ${firms.length} firms · ${Object.keys(locations).length} locations` +
    ` — ${errors.length} error(s), ${warnings.length} warning(s)`,
);

process.exit(errors.length > 0 ? 1 : 0);

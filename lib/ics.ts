// free signals: https://194-242-56-10.sslip.io/m/gh
import type { QuantEvent } from "./types";

const escape = (value: string) =>
  value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

const stripDashes = (iso: string) => iso.replace(/-/g, "");

/** DTEND is exclusive for all-day VEVENTs, so the last day needs +1. */
function dayAfter(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return next.toISOString().slice(0, 10).replace(/-/g, "");
}

/** RFC 5545 says lines must not exceed 75 octets; continuations start with a space. */
function fold(line: string): string {
  if (line.length <= 73) return line;
  const chunks: string[] = [line.slice(0, 73)];
  let rest = line.slice(73);
  while (rest.length > 72) {
    chunks.push(` ${rest.slice(0, 72)}`);
    rest = rest.slice(72);
  }
  if (rest) chunks.push(` ${rest}`);
  return chunks.join("\r\n");
}

export function buildCalendar(events: QuantEvent[], stamp = new Date()): string {
  const dtstamp = `${stamp.toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`;

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Quant-Events//Quant Firm Event Tracker//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Quant Events",
    "X-WR-CALDESC:Recruiting events, competitions and programs from quantitative trading firms",
  ];

  for (const event of events) {
    const where = event.locations.map((l) => `${l.city}, ${l.country}`).join(" / ");
    const deadline = event.applicationDeadline
      ? `Application deadline: ${event.applicationDeadline}\n`
      : "";
    const description =
      `${event.description}\n\n` +
      `Firm: ${event.firm.name}\n` +
      `Eligibility: ${event.eligibilityNote}\n` +
      deadline +
      `Date confidence: ${event.dateStatus}\n` +
      `More info: ${event.url}`;

    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.id}@quant-events`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${stripDashes(event.startDate)}`,
      `DTEND;VALUE=DATE:${dayAfter(event.endDate)}`,
      fold(`SUMMARY:${escape(`${event.firm.name} — ${event.name}`)}`),
      fold(`DESCRIPTION:${escape(description)}`),
      fold(`LOCATION:${escape(where)}`),
      `URL:${event.url}`,
      `CATEGORIES:${escape(event.type)}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

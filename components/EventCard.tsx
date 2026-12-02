// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
"use client";

import { DATE_STATUS, eligibilityShort, eventTypeIcon, eventTypeLabel, regionShort } from "@/lib/taxonomy";
import { daysUntil, formatDate, formatRange } from "@/lib/filter";
import type { QuantEvent } from "@/lib/types";

function DeadlineNote({ event, today }: { event: QuantEvent; today: string }) {
  if (!event.applicationDeadline) {
    return <span className="text-mist-400">No stated deadline</span>;
  }

  const days = daysUntil(event.applicationDeadline, today);

  if (days < 0) {
    return <span className="text-mist-400">Deadline passed ({formatDate(event.applicationDeadline)})</span>;
  }
  if (days === 0) {
    return <span className="font-semibold text-alert-400">Deadline is today</span>;
  }

  const urgent = days <= 21;
  return (
    <span className={urgent ? "font-semibold text-alert-400" : "text-mist-300"}>
      Apply by {formatDate(event.applicationDeadline)}
      <span className={urgent ? "" : "text-mist-400"}> · {days} day{days === 1 ? "" : "s"} left</span>
    </span>
  );
}

export function EventCard({ event, today }: { event: QuantEvent; today: string }) {
  const past = event.endDate < today;
  const status = DATE_STATUS[event.dateStatus];

  return (
    <article
      className={[
        "group relative flex flex-col overflow-hidden rounded-xl border border-ink-700 bg-ink-900/80",
        "transition duration-200 hover:border-ink-600 hover:bg-ink-850/90",
        past ? "opacity-60 hover:opacity-100" : "",
      ].join(" ")}
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-[3px]"
        style={{ backgroundColor: event.firm.color }}
      />

      <div className="flex flex-col gap-3 p-4 pl-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: event.firm.color }}
                aria-hidden
              />
              <span className="truncate text-[13px] font-semibold text-mist-200">{event.firm.name}</span>
            </div>
            <h2 className="mt-1 text-[15px] font-semibold leading-snug text-mist-100">
              <a
                href={event.url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-signal-400"
              >
                {event.name}
                <span className="ml-1 inline-block text-mist-400 transition group-hover:translate-x-0.5 group-hover:text-signal-400">
                  ↗
                </span>
              </a>
            </h2>
          </div>

          <div className="shrink-0 text-right">
            <div className="whitespace-nowrap rounded-md border border-ink-700 bg-ink-850 px-2 py-1 text-[12px] font-semibold tabular-nums text-mist-100">
              {formatRange(event.startDate, event.endDate)}
            </div>
            <div
              title={status.hint}
              className={[
                "mt-1 inline-block cursor-help text-[10px] font-semibold uppercase tracking-wider",
                event.dateStatus === "confirmed" ? "text-signal-400" : "text-mist-400",
              ].join(" ")}
            >
              {event.dateStatus === "confirmed" ? "✓ " : ""}
              {status.label}
            </div>
          </div>
        </div>

        <p className="text-[13px] leading-relaxed text-mist-300">{event.description}</p>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-ink-800 px-2 py-1 text-[11px] font-medium text-mist-300">
            <span aria-hidden style={{ color: event.firm.color }}>
              {eventTypeIcon(event.type)}
            </span>
            {eventTypeLabel(event.type)}
          </span>
          {event.eligibility.map((level) => (
            <span
              key={level}
              className="rounded-md border border-signal-500/25 bg-signal-500/10 px-2 py-1 text-[11px] font-medium text-signal-400"
            >
              {eligibilityShort(level)}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-mist-300">
          {event.locations.map((location, i) => (
            <span key={`${location.city}-${i}`} className="inline-flex items-center gap-1">
              <span aria-hidden>{location.flag}</span>
              {location.city}
              <span className="text-mist-400">· {regionShort(location.region)}</span>
            </span>
          ))}
        </div>

        <p className="text-[12px] text-mist-400">
          <span className="font-medium text-mist-300">Who can apply: </span>
          {event.eligibilityNote}
        </p>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink-800 bg-ink-950/50 px-5 py-2.5 text-[12px]">
        <DeadlineNote event={event} today={today} />
        <a
          href={event.url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 font-semibold text-mist-300 transition hover:text-signal-400"
        >
          Official page →
        </a>
      </div>
    </article>
  );
}

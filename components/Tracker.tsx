// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { EventCard } from "./EventCard";
import { FilterRail, type Counts } from "./FilterRail";
import {
  EMPTY_FILTERS,
  activeFilterCount,
  applyFilters,
  filtersFromParams,
  filtersToParams,
  monthKey,
  monthLabel,
  todayIso,
  type Filters,
} from "@/lib/filter";
import { buildCalendar } from "@/lib/ics";
import type { Firm, QuantEvent } from "@/lib/types";

interface Props {
  events: QuantEvent[];
  firms: Firm[];
  countries: { name: string; flag: string; count: number }[];
  serverToday: string;
}

export function Tracker({ events, firms, countries, serverToday }: Props) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [today, setToday] = useState(serverToday);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Read filters from the URL and resolve "today" in the viewer's own timezone once mounted,
  // so the server-rendered HTML and the first client render always agree.
  useEffect(() => {
    setToday(todayIso());
    const fromUrl = filtersFromParams(new URLSearchParams(window.location.search));
    if (activeFilterCount(fromUrl) > 0 || fromUrl.sort !== EMPTY_FILTERS.sort) setFilters(fromUrl);
  }, []);

  const patch = useCallback((next: Partial<Filters>) => {
    setFilters((current) => {
      const merged = { ...current, ...next };
      const params = filtersToParams(merged);
      const query = params.toString();
      window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
      return merged;
    });
  }, []);

  const reset = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const results = useMemo(() => applyFilters(events, filters, today), [events, filters, today]);

  // Each facet is counted against every filter *except* its own, so the numbers
  // show what each option would add rather than what is already selected.
  const counts = useMemo<Counts>(() => {
    const without = (key: keyof Filters) =>
      applyFilters(events, { ...filters, [key]: [] } as Filters, today);

    const tally = <T extends string>(list: QuantEvent[], pick: (e: QuantEvent) => T[]) => {
      const out: Record<string, number> = {};
      for (const event of list) for (const value of new Set(pick(event))) out[value] = (out[value] ?? 0) + 1;
      return out;
    };

    return {
      regions: tally(without("regions"), (e) => e.regions),
      countries: tally(without("countries"), (e) => e.countries),
      eligibility: tally(without("eligibility"), (e) => e.eligibility),
      types: tally(without("types"), (e) => [e.type]),
      firms: tally(without("firms"), (e) => [e.firmId]),
    };
  }, [events, filters, today]);

  const grouped = useMemo(() => {
    if (filters.sort !== "date-asc" && filters.sort !== "date-desc") {
      return [{ key: "all", label: "", events: results }];
    }
    const buckets = new Map<string, QuantEvent[]>();
    for (const event of results) {
      const key = monthKey(event.startDate);
      const bucket = buckets.get(key);
      if (bucket) bucket.push(event);
      else buckets.set(key, [event]);
    }
    return [...buckets.entries()].map(([key, list]) => ({ key, label: monthLabel(key), events: list }));
  }, [results, filters.sort]);

  const active = activeFilterCount(filters);

  const downloadCalendar = useCallback(() => {
    const blob = new Blob([buildCalendar(results)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "quant-events.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [results]);

  const rail = (
    <FilterRail
      filters={filters}
      patch={patch}
      reset={reset}
      counts={counts}
      firms={firms}
      countries={countries}
      activeCount={active}
    />
  );

  return (
    <div className="mx-auto grid w-full max-w-[1500px] gap-8 px-4 pb-20 sm:px-6 lg:grid-cols-[290px_minmax(0,1fr)] lg:px-8">
      <div className="hidden lg:block">{rail}</div>

      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums text-mist-100">{results.length}</span>
            <span className="text-[13px] text-mist-300">
              {results.length === 1 ? "event" : "events"}
              {active > 0 && <span className="text-mist-400"> · {active} filter{active === 1 ? "" : "s"} on</span>}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={downloadCalendar}
              disabled={results.length === 0}
              className="rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-[12px] font-medium text-mist-200 transition hover:border-signal-500/50 hover:text-signal-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ↓ Add to calendar (.ics)
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-[12px] font-medium text-mist-200 transition hover:border-ink-600 lg:hidden"
            >
              Filters{active > 0 ? ` (${active})` : ""}
            </button>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink-700 bg-ink-900/40 px-6 py-16 text-center">
            <p className="text-[15px] font-semibold text-mist-200">Nothing matches those filters</p>
            <p className="mx-auto mt-2 max-w-md text-[13px] text-mist-400">
              Try widening the region, clearing the level of study, or turning on “Include past events” to see
              where a firm usually runs this in the calendar year.
            </p>
            {active > 0 && (
              <button
                type="button"
                onClick={reset}
                className="mt-5 rounded-lg border border-ink-700 bg-ink-850 px-4 py-2 text-[13px] font-medium text-mist-200 transition hover:border-signal-500/50 hover:text-signal-400"
              >
                Reset all filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {grouped.map((group) => (
              <section key={group.key}>
                {group.label && (
                  <div className="mb-3 flex items-center gap-3">
                    <h2 className="text-[12px] font-semibold uppercase tracking-[0.16em] text-mist-400">
                      {group.label}
                    </h2>
                    <span className="h-px flex-1 bg-ink-800" />
                    <span className="text-[11px] tabular-nums text-mist-400">{group.events.length}</span>
                  </div>
                )}
                <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                  {group.events.map((event) => (
                    <EventCard key={event.id} event={event} today={today} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm"
          />
          <div className="animate-rise absolute inset-y-0 right-0 w-[min(360px,90vw)] overflow-y-auto border-l border-ink-700 bg-ink-900 p-5 scroll-thin">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-mist-100">Filters</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg border border-ink-700 px-3 py-1.5 text-[12px] text-mist-300 transition hover:text-mist-100"
              >
                Done
              </button>
            </div>
            {rail}
          </div>
        </div>
      )}
    </div>
  );
}

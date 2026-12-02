"use client";

import { useMemo, useState } from "react";
import { Chip, ClearButton, SectionTitle, Toggle } from "./ui";
import { ELIGIBILITY, EVENT_TYPES, REGIONS } from "@/lib/taxonomy";
import type { Filters, SortKey } from "@/lib/filter";
import type { Firm } from "@/lib/types";

export type Counts = {
  regions: Record<string, number>;
  countries: Record<string, number>;
  eligibility: Record<string, number>;
  types: Record<string, number>;
  firms: Record<string, number>;
};

interface Props {
  filters: Filters;
  patch: (next: Partial<Filters>) => void;
  reset: () => void;
  counts: Counts;
  firms: Firm[];
  countries: { name: string; flag: string; count: number }[];
  activeCount: number;
}

const SORTS: { id: SortKey; label: string }[] = [
  { id: "date-asc", label: "Soonest first" },
  { id: "date-desc", label: "Latest first" },
  { id: "deadline", label: "Deadline" },
  { id: "firm", label: "Firm A–Z" },
];

function toggleIn<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function FilterRail({ filters, patch, reset, counts, firms, countries, activeCount }: Props) {
  const [firmQuery, setFirmQuery] = useState("");
  const [countryQuery, setCountryQuery] = useState("");
  const [showAllCountries, setShowAllCountries] = useState(false);

  const visibleFirms = useMemo(() => {
    const q = firmQuery.trim().toLowerCase();
    return firms.filter((f) => !q || f.name.toLowerCase().includes(q));
  }, [firms, firmQuery]);

  const visibleCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    const matched = countries.filter((c) => !q || c.name.toLowerCase().includes(q));
    return showAllCountries || q ? matched : matched.slice(0, 8);
  }, [countries, countryQuery, showAllCountries]);

  return (
    <aside className="flex flex-col gap-6 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:pr-2 scroll-thin">
      <div>
        <label htmlFor="search" className="sr-only">
          Search events
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mist-400">⌕</span>
          <input
            id="search"
            type="search"
            value={filters.q}
            onChange={(e) => patch({ q: e.target.value })}
            placeholder="Search events, firms, cities…"
            className="w-full rounded-lg border border-ink-700 bg-ink-900 py-2.5 pl-9 pr-3 text-[13px] text-mist-100 placeholder:text-mist-400 transition focus:border-signal-500/50"
          />
        </div>
      </div>

      <div>
        <SectionTitle>Sort by</SectionTitle>
        <div className="grid grid-cols-2 gap-1.5">
          {SORTS.map((sort) => (
            <button
              key={sort.id}
              type="button"
              onClick={() => patch({ sort: sort.id })}
              className={[
                "rounded-lg border px-2 py-2 text-[12px] font-medium transition",
                filters.sort === sort.id
                  ? "border-signal-500/60 bg-signal-500/15 text-signal-400"
                  : "border-ink-700 bg-ink-850/60 text-mist-300 hover:border-ink-600 hover:text-mist-100",
              ].join(" ")}
            >
              {sort.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1 rounded-lg border border-ink-700 bg-ink-900/60 p-2.5">
        <Toggle
          checked={filters.openOnly}
          onChange={(v) => patch({ openOnly: v })}
          label="Applications still open"
          hint="Hide events whose deadline has passed"
        />
        <Toggle
          checked={filters.showPast}
          onChange={(v) => patch({ showPast: v })}
          label="Include past events"
          hint="Useful for seeing a firm's usual cycle"
        />
      </div>

      <div>
        <SectionTitle
          action={<ClearButton show={filters.regions.length > 0} onClick={() => patch({ regions: [] })} />}
        >
          Region
        </SectionTitle>
        <div className="flex flex-wrap gap-1.5">
          {REGIONS.map((region) => {
            const count = counts.regions[region.id] ?? 0;
            if (!count && !filters.regions.includes(region.id)) return null;
            return (
              <Chip
                key={region.id}
                active={filters.regions.includes(region.id)}
                onClick={() => patch({ regions: toggleIn(filters.regions, region.id) })}
                title={region.blurb}
                count={count}
              >
                {region.label}
              </Chip>
            );
          })}
        </div>
      </div>

      <div>
        <SectionTitle
          action={<ClearButton show={filters.countries.length > 0} onClick={() => patch({ countries: [] })} />}
        >
          Country
        </SectionTitle>
        <input
          type="search"
          value={countryQuery}
          onChange={(e) => setCountryQuery(e.target.value)}
          placeholder="Find a country…"
          className="mb-2 w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-[12px] text-mist-100 placeholder:text-mist-400 transition focus:border-signal-500/50"
        />
        <div className="flex flex-wrap gap-1.5">
          {visibleCountries.map((country) => {
            const count = counts.countries[country.name] ?? 0;
            return (
              <Chip
                key={country.name}
                active={filters.countries.includes(country.name)}
                onClick={() => patch({ countries: toggleIn(filters.countries, country.name) })}
                count={count}
              >
                <span aria-hidden>{country.flag}</span>
                {country.name}
              </Chip>
            );
          })}
        </div>
        {!countryQuery && countries.length > 8 && (
          <button
            type="button"
            onClick={() => setShowAllCountries((v) => !v)}
            className="mt-2 text-[11px] font-medium text-mist-400 transition hover:text-signal-400"
          >
            {showAllCountries ? "− Show fewer" : `+ ${countries.length - 8} more countries`}
          </button>
        )}
      </div>

      <div>
        <SectionTitle
          action={
            <ClearButton show={filters.eligibility.length > 0} onClick={() => patch({ eligibility: [] })} />
          }
        >
          Your level of study
        </SectionTitle>
        <div className="flex flex-col gap-1.5">
          {ELIGIBILITY.map((level) => {
            const active = filters.eligibility.includes(level.id);
            return (
              <button
                key={level.id}
                type="button"
                onClick={() => patch({ eligibility: toggleIn(filters.eligibility, level.id) })}
                aria-pressed={active}
                className={[
                  "flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition",
                  active
                    ? "border-signal-500/60 bg-signal-500/15"
                    : "border-ink-700 bg-ink-850/60 hover:border-ink-600",
                ].join(" ")}
              >
                <span className="min-w-0">
                  <span
                    className={[
                      "block text-[13px] font-medium",
                      active ? "text-signal-400" : "text-mist-200",
                    ].join(" ")}
                  >
                    {level.label}
                  </span>
                  <span className="block text-[11px] leading-tight text-mist-400">{level.blurb}</span>
                </span>
                <span className="shrink-0 rounded-full bg-ink-800 px-2 py-0.5 text-[11px] tabular-nums text-mist-400">
                  {counts.eligibility[level.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <SectionTitle action={<ClearButton show={filters.types.length > 0} onClick={() => patch({ types: [] })} />}>
          Event type
        </SectionTitle>
        <div className="flex flex-wrap gap-1.5">
          {EVENT_TYPES.map((type) => {
            const count = counts.types[type.id] ?? 0;
            if (!count && !filters.types.includes(type.id)) return null;
            return (
              <Chip
                key={type.id}
                active={filters.types.includes(type.id)}
                onClick={() => patch({ types: toggleIn(filters.types, type.id) })}
                count={count}
              >
                <span aria-hidden>{type.icon}</span>
                {type.label}
              </Chip>
            );
          })}
        </div>
      </div>

      <div>
        <SectionTitle action={<ClearButton show={filters.firms.length > 0} onClick={() => patch({ firms: [] })} />}>
          Firm
        </SectionTitle>
        <input
          type="search"
          value={firmQuery}
          onChange={(e) => setFirmQuery(e.target.value)}
          placeholder="Find a firm…"
          className="mb-2 w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-[12px] text-mist-100 placeholder:text-mist-400 transition focus:border-signal-500/50"
        />
        <div className="scroll-thin max-h-64 space-y-0.5 overflow-y-auto pr-1">
          {visibleFirms.map((firm) => {
            const active = filters.firms.includes(firm.id);
            return (
              <button
                key={firm.id}
                type="button"
                onClick={() => patch({ firms: toggleIn(filters.firms, firm.id) })}
                aria-pressed={active}
                className={[
                  "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] transition",
                  active ? "bg-signal-500/15 text-signal-400" : "text-mist-300 hover:bg-ink-850",
                ].join(" ")}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: firm.color }}
                  aria-hidden
                />
                <span className="min-w-0 flex-1 truncate">{firm.name}</span>
                <span className="shrink-0 text-[11px] tabular-nums text-mist-400">
                  {counts.firms[firm.id] ?? 0}
                </span>
              </button>
            );
          })}
          {visibleFirms.length === 0 && (
            <p className="px-2 py-3 text-[12px] text-mist-400">No firm matches “{firmQuery}”.</p>
          )}
        </div>
      </div>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-ink-700 bg-ink-850 px-3 py-2.5 text-[13px] font-medium text-mist-200 transition hover:border-alert-500/50 hover:text-alert-400"
        >
          Reset all filters ({activeCount})
        </button>
      )}
    </aside>
  );
}

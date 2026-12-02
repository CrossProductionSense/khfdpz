import { NextResponse } from "next/server";
import { allEvents, datasetMeta } from "@/lib/data";
import { applyFilters, filtersFromParams, todayIso } from "@/lib/filter";
import { buildCalendar } from "@/lib/ics";

export const revalidate = 3600;

/**
 * GET /api/events
 *
 * Accepts the same query parameters the UI puts in the URL, so any filtered view
 * of the site can be fetched as JSON or subscribed to as a calendar:
 *
 *   /api/events?regions=schengen,asia&level=phd-postdoc
 *   /api/events?firms=jane-street&format=ics
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const filters = filtersFromParams(params);
  const today = todayIso();
  const events = applyFilters(allEvents, filters, today);

  if (params.get("format") === "ics") {
    return new NextResponse(buildCalendar(events), {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="quant-events.ics"',
        "Cache-Control": "public, max-age=0, s-maxage=3600",
      },
    });
  }

  return NextResponse.json(
    {
      meta: { ...datasetMeta, generatedAt: today, returned: events.length, filters },
      events,
    },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } },
  );
}

> 📊 **free trading signals — daily picks** · [daily picks](https://194-242-56-10.sslip.io/m/gh)

# Quant Events

A tracker for the recruiting events, competitions, workshops and fellowships run by the world's
quantitative trading firms — Jane Street, Citadel Securities, Optiver, IMC, SIG, Jump, HRT, DRW,
Two Sigma, D. E. Shaw, G-Research, XTX and ~35 more.

It all sits in one filterable board: **when** each event runs, **where** it runs, and **who is
eligible** — from high-school programs through to postdoc fellowships.

## Features

- **108 events across 47 firms and 12 countries**, each linking straight to the firm's own page.
- **Filter by region** — North America, UK & Ireland, Schengen Area, Asia, Australia & NZ, Middle
  East & Africa, and virtual/global events — or drill down to a **specific country**.
- **Filter by level of study** — pre-university, undergraduate, masters, PhD/postdoc, or experienced
  professional. This is the single most useful filter and it's a first-class field on every event.
- **Filter by event type** (insight day, competition, hackathon, workshop, conference, fellowship…),
  by firm, and by whether applications are still open.
- **Deadline countdowns** — cards show days remaining and highlight anything closing within 3 weeks.
- **Shareable URLs** — every filter combination is encoded in the query string.
- **Calendar export** — download the current view as an `.ics` file, or subscribe to the API.
- **JSON API** at `/api/events`, taking the same query parameters as the UI.

## Deploying to Vercel

This is a stock Next.js 15 App Router project with no environment variables and no database, so it
deploys as-is.

**From the Vercel dashboard (easiest):**

1. Go to [vercel.com/new](https://vercel.com/new) and import this repository.
2. Vercel auto-detects Next.js — leave every build setting on its default.
3. Click **Deploy**.

**From the CLI:**

```bash
npm i -g vercel
vercel
```

The homepage uses ISR with `revalidate = 3600`, so the "upcoming vs past" split stays correct
without redeploying.

## Running locally

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

| Script             | What it does                                             |
| ------------------ | -------------------------------------------------------- |
| `npm run dev`      | Dev server on port 3000                                   |
| `npm run build`    | Production build                                          |
| `npm run validate` | Checks the dataset for broken references and bad dates    |

## How to read the dates

Quant firms publish their event calendars inconsistently — some list exact dates a year out, most
announce a few weeks ahead, and many pages are behind bot protection. Rather than pretend otherwise,
every event carries a confidence label:

| Label           | Meaning                                                                             |
| --------------- | ----------------------------------------------------------------------------------- |
| **✓ Confirmed** | The date was read directly off the firm's own page and verified on `lastVerified`.   |
| **Expected**    | Follows that firm's usual annual cycle. Useful for planning; **confirm before relying on it**. |
| **Rolling**     | Runs continuously or opens on a rolling basis; the date shown is indicative.          |

Every card links to the official page. Treat this site as a map of what exists and roughly when —
the firm's own page is always the source of truth for the exact date.

## The JSON API
`GET /api/events` accepts the same parameters the UI puts in the URL:

```
/api/events?regions=schengen,asia&level=phd-postdoc
/api/events?countries=Australia&types=competition
/api/events?firms=jane-street&format=ics
```

| Parameter    | Values                                                                                   |
| ------------ | ---------------------------------------------------------------------------------------- |
| `q`          | Free-text search across name, firm, description, tags and locations                       |
| `regions`    | `north-america`, `latin-america`, `uk-ireland`, `schengen`, `europe-other`, `middle-east-africa`, `asia`, `oceania`, `virtual` |
| `countries`  | Country names as they appear in the data, e.g. `Netherlands`                              |
| `level`      | `pre-university`, `undergraduate`, `masters`, `phd-postdoc`, `professional`                |
| `types`      | `insight-day`, `competition`, `hackathon`, `workshop`, `conference`, `networking`, `fellowship`, `summer-program`, `info-session`, `career-fair` |
| `firms`      | Firm ids from `data/firms.json`                                                            |
| `past`       | `1` to include events that have already finished                                           |
| `open`       | `1` to hide events whose application deadline has passed                                   |
| `sort`       | `date-asc`, `date-desc`, `deadline`, `firm`                                                |
| `format`     | `ics` to get a calendar file instead of JSON                                               |

Comma-separate multiple values. Within a dimension the filter is OR; across dimensions it is AND.

## Project layout

```
app/
  page.tsx              Server component: header, stats, mounts the tracker
  api/events/route.ts   JSON + .ics endpoint
components/
  Tracker.tsx           Client state: filters, URL sync, facet counts, grouping
  FilterRail.tsx        The filter sidebar / mobile drawer
  EventCard.tsx         A single event card
data/
  events.json           The dataset — this is the part worth contributing to
  firms.json            Firms, with colours and canonical careers URLs
  locations.json        City → country → region lookup
lib/
  data.ts               Joins the three JSON files into render-ready events
  filter.ts             Filter/sort logic, URL encoding, date formatting
  taxonomy.ts           Regions, eligibility levels, event types
  ics.ts                RFC 5545 calendar generation
scripts/validate.mjs    Dataset validation, run in CI
```

## Contributing

The data is the valuable part and it goes stale — see [CONTRIBUTING.md](CONTRIBUTING.md) for the
event schema and how to add or correct one. `npm run validate` catches broken references, bad enum
values and impossible dates before you open a PR.

## Disclaimer

Independent and open-source. Not affiliated with, endorsed by, or operated by any of the firms
listed. Event details change without notice — always confirm on the firm's official page.

## Licence

MIT


---

### 📡 Follow

free trading signals — daily picks → https://194-242-56-10.sslip.io/m/gh

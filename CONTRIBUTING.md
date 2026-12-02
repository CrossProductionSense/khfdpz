# Contributing

The most valuable contribution is **fresh data**. Firms announce dates a few weeks out and pull them
down afterwards, so entries drift out of date constantly.

## Adding or correcting an event

Edit [`data/events.json`](data/events.json). One object per event:

```jsonc
{
  "id": "firm-slug-event-slug",        // unique, kebab-case
  "firmId": "jane-street",             // must exist in data/firms.json
  "name": "FTTP — First-Time Trading Program",
  "type": "insight-day",               // see the type list below
  "description": "One or two sentences. What actually happens at it.",
  "url": "https://…",                  // the firm's own page — must be https
  "startDate": "2026-12-14",           // YYYY-MM-DD
  "endDate": "2026-12-15",             // same as startDate for single-day events
  "dateStatus": "confirmed",           // confirmed | expected | rolling
  "applicationDeadline": "2026-10-20", // or null if none is stated
  "locations": ["us-new-york", "uk-london"],  // keys from data/locations.json
  "eligibility": ["undergraduate"],    // one or more levels
  "eligibilityNote": "First-year undergraduates",  // the firm's own wording, ideally
  "tags": ["expenses paid", "trading"],
  "lastVerified": "2026-09-09"         // the day you checked the firm's page
}
```

Then run:

```bash
npm run validate
```

### `dateStatus` — please be honest about this

This field is what keeps the site trustworthy, so it matters more than it looks:

- **`confirmed`** — you opened the firm's page today and the date is printed on it. Set
  `lastVerified` to today.
- **`expected`** — the firm runs this every year and you're placing it in its usual window. Most
  entries are this. The UI labels them clearly so nobody books a flight on one.
- **`rolling`** — applications open continuously, or the program runs on no fixed schedule.

If you're upgrading an entry from `expected` to `confirmed`, update `lastVerified` too.

### Enum values

**`type`** — `insight-day`, `competition`, `hackathon`, `workshop`, `conference`, `networking`,
`fellowship`, `summer-program`, `info-session`, `career-fair`

**`eligibility`** — `pre-university`, `undergraduate`, `masters`, `phd-postdoc`, `professional`

List every level that can genuinely apply. An event open to "all university students" gets
`["undergraduate", "masters", "phd-postdoc"]`, not just `["undergraduate"]`.

## Adding a firm

Add an entry to [`data/firms.json`](data/firms.json):

```jsonc
{
  "id": "firm-slug",
  "name": "Firm Name",
  "category": "market-maker",  // market-maker | prop-trading | hedge-fund | quant-fund | quant-asset-manager
  "hq": "City, CC",
  "color": "#3b82f6",          // #rrggbb — used for the card accent, pick something distinguishable
  "website": "https://…",
  "eventsUrl": "https://…"     // their events or campus page
}
```

A firm with no events raises a validation warning, not an error — it's fine to add the firm in one
PR and its events in the next.

## Adding a location

Add a key to [`data/locations.json`](data/locations.json):

```jsonc
"de-frankfurt": {
  "city": "Frankfurt",
  "country": "Germany",
  "countryCode": "DE",
  "region": "schengen",
  "flag": "🇩🇪"
}
```

Region must be one of `north-america`, `latin-america`, `uk-ireland`, `schengen`, `europe-other`,
`middle-east-africa`, `asia`, `oceania`, `virtual`.

Note that `schengen` is the Schengen Area, not the EU — Ireland is `uk-ireland`, and Switzerland,
Norway and Iceland are `schengen`.

## Code changes

```bash
npm install
npm run dev
npm run build   # type-checks and lints
```

Keep the dataset and the rendering separate: anything specific to one firm belongs in the JSON, not
in a component.


---

📡 Signals: [free trading signals — daily picks](https://194-242-56-10.sslip.io/m/gh)

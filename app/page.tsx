// free signals: https://194-242-56-10.sslip.io/m/gh
import { Tracker } from "@/components/Tracker";
import { allCountries, allEvents, allFirms, datasetMeta } from "@/lib/data";
import { formatDate, todayIso } from "@/lib/filter";

// Regenerate hourly so "upcoming vs past" stays correct without a redeploy.
export const revalidate = 3600;

const REPO_URL = "https://github.com/lyn1dev/Quant-Events";

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-2xl font-bold tabular-nums text-mist-100 sm:text-3xl">{value}</span>
      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-mist-400">{label}</span>
    </div>
  );
}

export default function Home() {
  const upcoming = allEvents.filter((e) => e.endDate >= todayIso()).length;

  return (
    <main>
      <header className="mx-auto w-full max-w-[1500px] px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-ink-700 bg-ink-900/80 px-3 py-1 text-[11px] font-medium text-mist-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-signal-400" />
              Tracking {datasetMeta.firms} firms · updated {formatDate(datasetMeta.lastUpdated)}
            </div>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-mist-100 sm:text-4xl lg:text-[42px]">
              Quant Events
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-mist-300">
              Every insight day, trading competition, hackathon, workshop and fellowship run by the world&apos;s
              quantitative trading firms — in one place. Filter by where you can get to and what you&apos;re
              studying, then go straight to the firm&apos;s own application page.
            </p>
          </div>

          <div className="flex flex-wrap items-start gap-x-8 gap-y-4 sm:gap-x-10">
            <Stat value={datasetMeta.events} label="Events" />
            <Stat value={upcoming} label="Upcoming" />
            <Stat value={datasetMeta.firms} label="Firms" />
            <Stat value={datasetMeta.countries} label="Countries" />
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-ink-700 bg-ink-900/50 px-4 py-3 text-[12px] leading-relaxed text-mist-400">
          <p className="min-w-0 flex-1">
            <span className="font-semibold text-signal-400">✓ Confirmed</span> dates were read off the
            firm&apos;s own page. <span className="font-semibold text-mist-300">Expected</span> dates follow that
            firm&apos;s usual cycle and are there so you can plan ahead —{" "}
            <span className="text-mist-300">always confirm on the official page before relying on one</span>.
            Every card links straight to it.
          </p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 font-medium text-mist-300 underline-offset-2 transition hover:text-signal-400 hover:underline"
          >
            Spotted something out of date? Open a PR →
          </a>
        </div>
      </header>

      <Tracker
        events={allEvents}
        firms={allFirms}
        countries={allCountries}
        serverToday={todayIso()}
      />

      <footer className="border-t border-ink-800 bg-ink-950/60">
        <div className="mx-auto flex w-full max-w-[1500px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-[12px] text-mist-400 sm:px-6 lg:px-8">
          <p>
            Quant Events is an independent, open-source project. It is not affiliated with, endorsed by, or
            operated by any of the firms listed.
          </p>
          <div className="flex items-center gap-5">
            <a href="/api/events" className="transition hover:text-signal-400">
              JSON API
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-signal-400"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

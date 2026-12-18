import Link from "next/link";
import type { MapLocation } from "@/lib/mapLocations";
import { buildMapPlaceGroups } from "@/lib/mapPlaceGroups";

const linkClass = "font-medium text-stone-900 underline decoration-stone-300 underline-offset-2 transition hover:decoration-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2";

export default function MapPlaceIndex({
  locations,
}: {
  locations: readonly MapLocation[];
}) {
  const groups = buildMapPlaceGroups(locations);

  return (
    <section
      aria-labelledby="map-place-index-heading"
      className="mt-8 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm md:p-6"
    >
      <h2
        id="map-place-index-heading"
        className="font-serif text-2xl font-semibold text-stone-900"
      >
        Browse reviewed places
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
        Places with one entry link directly to it. Expand a place with multiple
        entries to browse them from newest to oldest.
      </p>

      <details className="mt-4 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
        <summary className="cursor-pointer font-medium text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2">
          Show all {groups.length} reviewed places
        </summary>
        <ul className="mt-4 grid items-start gap-x-8 gap-y-3 border-t border-stone-200 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map(({ placeId, placeName, locations: entries }) => (
            <li key={placeId} className="min-w-0 wrap-anywhere text-sm">
              {entries.length === 1 ? (
                <>
                  <Link href={entries[0].eventHref} prefetch={false} className={linkClass}>
                    {placeName}
                    <span className="sr-only"> — {entries[0].eventTitle}</span>
                  </Link>
                  <span className="ml-2 whitespace-nowrap text-stone-600">1 entry</span>
                </>
              ) : (
                <details>
                  <summary className="cursor-pointer font-medium text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2">
                    {placeName}
                    <span className="ml-2 whitespace-nowrap font-normal text-stone-600">
                      {entries.length} entries
                    </span>
                  </summary>
                  <ol className="mt-3 space-y-3 border-l border-stone-300 pl-4">
                    {entries.map((entry) => (
                      <li key={entry.id}>
                        <span className="block text-xs text-stone-600">{entry.eventDateLabel}</span>
                        <Link href={entry.eventHref} prefetch={false} className={linkClass}>
                          {entry.eventTitle}
                        </Link>
                      </li>
                    ))}
                  </ol>
                </details>
              )}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

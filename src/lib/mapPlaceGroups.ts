import type { MapLocation } from "@/lib/mapLocations";
import { compareEventsChronologicallyDescending } from "@/components/timelineUtils";
import { normalizeSearchText, searchSpellings } from "@/lib/searchText";

export type MapPlaceGroup = {
  placeId: string;
  placeName: string;
  latitude: number;
  longitude: number;
  precision: MapLocation["precision"];
  locations: MapLocation[];
};

export function buildMapPlaceGroups(
  locations: readonly MapLocation[]
): MapPlaceGroup[] {
  const groupByPlaceId = new Map<string, MapPlaceGroup>();

  locations.forEach((location) => {
    const existingGroup = groupByPlaceId.get(location.placeId);
    if (existingGroup) {
      existingGroup.locations.push(location);
      return;
    }

    groupByPlaceId.set(location.placeId, {
      placeId: location.placeId,
      placeName: location.placeName,
      latitude: location.latitude,
      longitude: location.longitude,
      precision: location.precision,
      locations: [location],
    });
  });

  return Array.from(groupByPlaceId.values())
    .map((group) => ({
      ...group,
      locations: group.locations.sort(
        (first, second) =>
          compareEventsChronologicallyDescending(first.chronology, second.chronology)
      ),
    }))
    .sort((first, second) =>
      first.placeName.localeCompare(second.placeName)
    );
}

// Match only whole place components. In particular "UK" is not a fragment
// of "Ukraine", and "New South Wales, Australia" is not in the UK.
const aliases = new Map([
  ["us", "united states"], ["usa", "united states"],
  ["united states of america", "united states"],
  ["uk", "united kingdom"], ["gb", "united kingdom"],
  ["britain", "united kingdom"], ["great britain", "united kingdom"],
  ["deutschland", "germany"], ["czech republic", "czechia"],
  ["turkiye", "turkey"], ["munchen", "munich"], ["muenchen", "munich"],
  ["koln", "cologne"], ["koeln", "cologne"], ["plzen", "pilsen"],
  ["praha", "prague"], ["wien", "vienna"], ["gent", "ghent"],
  ["brussel", "brussels"], ["bruxelles", "brussels"],
]);

function placeKey(value: string) {
  const name = normalizeSearchText(value);
  return aliases.get(name) ?? name;
}

export function findMapPlaceGroups(
  groups: readonly MapPlaceGroup[],
  query: string
): MapPlaceGroup[] {
  const needle = placeKey(query);
  if (!needle) return [];

  // A country marker represents only country-level evidence. Offer it
  // alongside the named locations in that country, even on an exact match.
  const countryMatches = groups.filter((group) => {
    const country = placeKey(group.placeName.split(",").at(-1)!);
    return country === needle ||
      (group.precision === "country" && placeKey(group.placeName.split(",")[0]) === needle) ||
      (needle === "united kingdom" &&
        ["england", "scotland", "wales", "northern ireland"].includes(country));
  });
  if (countryMatches.length) {
    return countryMatches.sort((a, b) =>
      Number(placeKey(b.placeName) === needle) - Number(placeKey(a.placeName) === needle)
    );
  }
  if (["united kingdom", "united states"].includes(needle)) return [];

  const exactMatches = groups.filter((group) => placeKey(group.placeName) === needle);
  if (exactMatches.length) return exactMatches;
  return groups.filter((group) =>
    searchSpellings(group.placeName).some((name) => name.includes(needle))
  );
}

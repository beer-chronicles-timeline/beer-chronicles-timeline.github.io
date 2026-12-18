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

// Search by modern administrative boundaries without changing historical
// place names, roles or marker precision. Checked against Natural Earth
// Admin 1 (10m) and the existing place labels. Only supplement missing
// components. Neither event tags nor approximate centroids imply membership.
const regionalPlaces: Record<string, string[]> = {
  "baden-wurttemberg": ["birenbach", "lorrach", "stuttgart", "sulzbach_an_der_murr"],
  bavaria: [
    "augsburg", "bamberg", "bayreuth", "burgkunstadt", "erding", "eslarn",
    "falkenberg_oberpfalz", "forchheim", "freising", "graefelfing", "gundelfingen",
    "gunzenhausen", "hull", "huppendorf", "ingolstadt", "kelheim", "merkendorf_memmelsdorf",
    "mitterteich", "munich", "neuhaus_windischeschenbach", "nuremberg", "reckendorf",
    "schierling", "seeon", "spalt", "truchtlaching", "upper_palatinate",
    "vilshofen", "windischeschenbach",
  ],
  brandenburg: ["boernicke", "neuzelle"],
  hesse: ["frankfurt", "michelstadt", "romrod"],
  "lower saxony": ["einbeck", "goslar", "hannover", "rethmar"],
  "north rhine-westphalia": ["aachen", "cologne", "dortmund", "dusseldorf", "issum"],
  "rhineland-palatinate": ["bingen_am_rhein", "ludwigshafen", "mainz", "pruem", "trier", "worms"],
  saarland: ["homburg", "saarbrucken", "schmelz"],
  saxony: ["leipzig"],
  "saxony-anhalt": ["dollnitz", "ilsenburg", "magdeburg"],
  "schleswig-holstein": ["lubeck", "ponitz", "timmendorfer_strand"],
  thuringia: ["bad_koestritz", "jena", "lichtenhain_jena", "woellnitz_jena"],
  "new york": ["new_york_city"],
  "new south wales": ["botany_sydney"],
  quebec: ["montreal", "quebec_city"],
  "kwazulu-natal": ["durban"],
};
const regions = new Map(Object.entries(regionalPlaces));

// Match only whole place components. In particular "UK" is not a fragment
// of "Ukraine", and "New South Wales, Australia" is not in the UK.
const aliases = new Map([
  ["us", "united states"], ["usa", "united states"],
  ["united states of america", "united states"],
  ["uk", "united kingdom"], ["gb", "united kingdom"],
  ["britain", "united kingdom"], ["great britain", "united kingdom"],
  ["bayern", "bavaria"], ["hessen", "hesse"], ["niedersachsen", "lower saxony"],
  ["nordrhein-westfalen", "north rhine-westphalia"], ["nrw", "north rhine-westphalia"],
  ["rheinland-pfalz", "rhineland-palatinate"], ["sachsen", "saxony"],
  ["sachsen-anhalt", "saxony-anhalt"], ["thuringen", "thuringia"],
  ["baden-wuerttemberg", "baden-wurttemberg"], ["oberpfalz", "upper palatinate"],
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

function countryMatches(country: string, query: string) {
  return country === query || (query === "united kingdom" &&
    ["england", "scotland", "wales", "northern ireland"].includes(country));
}

function matchesRegion(group: MapPlaceGroup, parts: string[], query: string) {
  return parts.slice(0, -1).includes(query) || regions.get(query)?.includes(group.placeId);
}

export function findMapPlaceGroups(
  groups: readonly MapPlaceGroup[],
  query: string
): MapPlaceGroup[] {
  const terms = query.split(",").map(placeKey).filter(Boolean);
  if (!terms.length) return [];
  const [needle] = terms;

  if (terms.length > 1) {
    // Preserve explicit datalist selections. Otherwise allow omitted regions
    // and normalize each component independently (e.g. "München, Germany").
    const exact = groups.filter((group) =>
      group.placeName.split(",").map(placeKey).join(",") === terms.join(",")
    );
    if (exact.length) return exact;
    return groups.filter((group) => {
      const parts = group.placeName.split(",").map(placeKey);
      return terms.every((term) =>
        countryMatches(parts.at(-1)!, term) || matchesRegion(group, parts, term) ||
        parts[0].startsWith(term + " (")
      );
    });
  }

  // A country marker represents only country-level evidence. Offer it
  // alongside the named locations in that country, even on an exact match.
  const countries = groups.filter((group) => {
    const country = placeKey(group.placeName.split(",").at(-1)!);
    return countryMatches(country, needle) ||
      (group.precision === "country" && placeKey(group.placeName.split(",")[0]) === needle);
  });
  if (countries.length) {
    return countries.sort((a, b) =>
      Number(placeKey(b.placeName) === needle) - Number(placeKey(a.placeName) === needle)
    );
  }
  if (["united kingdom", "united states"].includes(needle)) return [];

  if (regions.has(needle)) {
    return groups.filter((group) => matchesRegion(group, group.placeName.split(",").map(placeKey), needle));
  }
  const exactMatches = groups.filter((group) => placeKey(group.placeName) === needle);
  if (exactMatches.length) return exactMatches;
  return groups.filter((group) =>
    searchSpellings(group.placeName).some((name) => name.includes(needle))
  );
}

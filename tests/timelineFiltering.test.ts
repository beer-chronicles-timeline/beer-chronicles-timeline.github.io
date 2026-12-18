import assert from "node:assert/strict";
import test from "node:test";
import { filterTimelineEvents } from "../src/components/timelineFiltering.ts";
import type { TimelineEvent } from "../src/lib/types.ts";

const events: TimelineEvent[] = ["Laško", "Žalec", "Schüttinger"].map((title) => ({
  id: title,
  title,
  description: "Search fixture with café in the description",
  event_date: null,
  historical_year: 2000,
  image_url: null,
  created_at: null,
  category: "Events",
  tags: [{ id: "tag", name: "Example" }],
}));

const options = {
  events,
  activeCategory: null,
  startYear: 1800,
  endYear: 2026,
  selectedTagIds: [],
  isOldestFirst: true,
  searchQuery: "",
};

test("timeline matching ignores accents and case without changing displayed text", () => {
  for (const [query, title] of [["Lasko", "Laško"], ["ZALEC", "Žalec"], ["Schuttinger", "Schüttinger"], ["Laško", "Laško"]]) {
    const result = filterTimelineEvents({ ...options, searchQuery: query });
    assert.deepEqual(result.map((event) => event.title), [title]);
    assert.equal(result[0], events.find((event) => event.title === title));
  }
});

test("accent-insensitive search retains all-token matching and other filters", () => {
  assert.equal(filterTimelineEvents({ ...options, searchQuery: "  lasko CAFE  " }).length, 1);
  assert.equal(filterTimelineEvents({ ...options, searchQuery: "lasko missing" }).length, 0);
  assert.equal(filterTimelineEvents({ ...options, searchQuery: "lasko", endYear: 1900 }).length, 0);
  assert.equal(filterTimelineEvents({ ...options, searchQuery: "lasko", activeCategory: "Other" }).length, 0);
  assert.equal(filterTimelineEvents({ ...options, searchQuery: "lasko", selectedTagIds: ["missing"] }).length, 0);
  assert.equal(filterTimelineEvents({ ...options, searchQuery: "  " }).length, events.length);
});

function matches(query: string, title: string, description = "", tags: string[] = []) {
  const event = {
    ...events[0], title, description,
    tags: tags.map((name) => ({ id: name, name })),
  };
  return filterTimelineEvents({ ...options, events: [event], searchQuery: query }).length === 1;
}

test("short beer terms and abbreviations avoid incidental matches", () => {
  for (const [query, hit, miss] of [
    ["IPA", "Double-IPAs", "municipal participation and principal"],
    ["ale", "Pale ales", "Alex held a sale on a large scale"],
    ["USA", "USA", "thousands of usable bottles in usage"],
    ["ESB", "ESB", "Liebesbier"],
    ["porter", "Porters", "importers and supporters"],
  ]) {
    assert.ok(matches(query, hit), hit);
    assert.ok(!matches(query, miss, miss), miss);
  }
});

test("word prefixes work while typing, across punctuation and in the full description", () => {
  for (const prefix of ["p", "pi", "pil", "pils", "pilsn"]) {
    assert.ok(matches(prefix, "A new beer", "Background. ".repeat(30) + "Pilsner-style"));
  }
  assert.ok(matches("KOLSch cafe", "Kölsch—Café"));
  assert.ok(matches("東京", "「東京」"));
  assert.ok(matches("&", "Maisel & Friends"));
  assert.ok(!matches("&", "Pale ale"));
  assert.ok(!matches("pils", "pupils"));
  assert.ok(!matches("bock", "Doppelbock"));
  assert.ok(matches("bock", "Doppelbock", "", ["Bock"]));
});

test("complete tag names can satisfy search terms alongside title and body words", () => {
  const tags = ["IPA", "United Kingdom", "Kölsch"];
  assert.ok(matches("ipa", "Brewery", "", tags));
  assert.ok(matches("kolsch", "Brewery", "", tags));
  assert.ok(matches("brew united  KINGDOM ipa fir", "Brewery", "First release", tags));
  assert.ok(!matches("united", "Brewery", "", tags));
  assert.ok(!matches("kol", "Brewery", "", tags));
  assert.ok(!matches("ipa missing", "Brewery", "", tags));
  assert.ok(!matches("ipa", "Brewery", "", ["Double IPA"]));
});

test("preview tag IDs resolve for search and respect filters and chronological order", () => {
  const preview = events.map((event, index) => ({
    ...event, historical_year: 1990 + index, tags: [{ id: "us", name: "" }],
  }));
  const query = {
    ...options, events: preview, urlTags: [{ id: "us", name: "USA" }],
    searchQuery: "usa cafe", selectedTagIds: ["us"], startYear: 1991,
  };
  assert.deepEqual(filterTimelineEvents(query), [preview[1], preview[2]]);
  assert.deepEqual(filterTimelineEvents({ ...query, isOldestFirst: false }), [preview[2], preview[1]]);
  assert.deepEqual(filterTimelineEvents({ ...query, selectedTagIds: ["other"] }), []);
  assert.deepEqual(filterTimelineEvents({ ...query, activeCategory: "Laws" }), []);
});

test("initialisms match as words even when dotted, without scattering initials", () => {
  for (const [dotted, plain] of [["I.P.A.", "IPA"], ["U.S.A.", "USA"], ["E.S.B", "ESB"]]) {
    assert.ok(matches(dotted, plain));
    assert.ok(matches(plain, dotted));
    assert.ok(matches(dotted, "Fixture", "", [plain]));
    assert.ok(!matches(dotted, "In public an early brewer started using unusual ales"));
  }
  assert.ok(matches("IPA festival", "I.P.A. Festival"));
  assert.ok(!matches("I.P.A.", "municipal participation"));
});

test("alternate spellings match without changing source text or broadening ordinary oe", () => {
  for (const [query, name] of [
    ["Nogne O", "Nøgne Ø"], ["Sorensen", "Sørensen"], ["Strassenbrau", "Straßenbräu"],
    ["Strassenbraeu", "Straßenbräu"], ["Koelsch", "Kölsch"], ["KOLSCH", "Kölsch"],
  ]) {
    assert.ok(matches(query, name));
    assert.ok(matches(query, "Fixture", name));
    assert.ok(matches(query, "Fixture", "", [name]));
  }
  assert.ok(!matches("poet", "pot"));
});

test("timeline filters intersect displayed periods including BCE and expire revised ranges", () => {
  const hits = (event: Partial<TimelineEvent>, startYear: number, endYear: number) =>
    filterTimelineEvents({ ...options, events: [{...events[0], ...event}], startYear, endYear }).length;
  const decade = { historical_year: 1910, date_precision: "decade" } as const;
  assert.equal(hits(decade, 1914, 1918), 1);
  assert.equal(hits(decade, 1920, 1921), 0);
  const century = { event_date: "1500-01-01", historical_year: null, date_precision: "century" } as const;
  assert.equal(hits(century, 1501, 1550), 1);
  assert.equal(hits(century, 1600, 1600), 1);
  assert.equal(hits(century, 1601, 1602), 0);
  const hildegard = {
    id: "9d9bd659-d8bd-4990-950c-c4d83352e542", historical_year: 1158, date_precision: "year",
    description: "Between about 1151 and 1158, ...",
  } as const;
  assert.equal(hits(hildegard, 1151, 1157), 1);
  assert.equal(hits(hildegard, 1150, 1150), 0);
  assert.equal(hits({ ...hildegard, description: "Revised" }, 1151, 1157), 0);
  const bce = {
    id: "e466350c-db9b-4c1d-9e9e-8016c7377998", historical_year: -3200, date_precision: "century",
    description: "Between approximately 3400 and 2900 BCE, ...",
  } as const;
  assert.equal(hits(bce, -3400, -3300), 1);
  assert.equal(hits(bce, -2900, -2900), 1);
  assert.equal(hits(bce, -2899, -2890), 0);
  assert.equal(hits({ ...bce, date_precision: "year" }, -3400, -3300), 0);
});

test("country initials and complete names match text and tags as units", () => {
  for (const q of ["US", "U.S.", "USA", "U.S.A.", "United States", "United States of America"]) {
    assert.ok(matches(q, "U.S. patent"));
    assert.ok(matches(q, "United States"));
    assert.ok(matches(q + " lager", "New lager", "", ["USA"]));
    assert.ok(!matches(q, "Tell us about using used barrels"));
  }
  for (const q of ["UK", "U.K.", "GB", "United Kingdom"]) {
    assert.ok(matches(q, "U.K. records"));
    assert.ok(matches(q, "Brewer", "", ["United Kingdom"]));
    assert.ok(!matches(q, "Ukraine and the United Kingdom of the Netherlands"));
  }
});

test("numeric searches retain decimals, grouped thousands and product numbers", () => {
  for (const q of ["0.0%", "0,0", "0.0"]) {
    assert.ok(matches(q, "Guinness 0.0"));
    assert.ok(!matches(q, "0.5%, 90,000 euros, episode 0, 0.05%"));
  }
  assert.ok(matches("8.5%", "8.5 percent"));
  assert.ok(matches("11000", "11,000 BCE"));
  assert.ok(matches("#11", "Hopfenreiter #11"));
  assert.ok(!matches("#11", "117 votes on November 11, #110"));
  assert.ok(matches("No. 6 porter", "Baltika No. 6 Porter"));
  assert.ok(!matches("No. 6", "November 6, 60 bottles of No. 65"));
  assert.ok(!matches("No. 1", "No. 11"));
});

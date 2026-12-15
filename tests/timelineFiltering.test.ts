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

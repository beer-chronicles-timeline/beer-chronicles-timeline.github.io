import assert from "node:assert/strict";
import test from "node:test";
import { formatEventDate, getEventChronologicalSortValue, getEventTimelineYear } from "../src/components/timelineUtils.ts";
import { getReviewedEventDateLabel } from "../src/lib/eventDateDisplay.ts";
import type { TimelineEvent } from "../src/lib/types.ts";

// Reviewed approximate dates must match the text and chronological anchor.
const reviewedCases = [
  ["2b7e5d25-f9d4-4e55-8bb4-6ab9bf83fa22", "2005-01-01", "Around 2005,", "ca. 2005"],
  ["4ef65a2b-3d91-4c87-b026-7189e54ca631", "1965-01-01", "Around 1965,", "ca. 1965"],
  ["64bc94a8-09c7-4551-9340-ce92eadbb26f", "1935-01-01", "Around 1935,", "ca. 1935"],
  ["b70c5601-1045-4354-8d32-b64d2fb60cdc", "1800-01-01", "Around 1800,", "ca. 1800"],
  ["0d6d02c8-e7df-444a-9e58-5811a08d2c3e", "1703-01-01", "Around 1703,", "ca. 1703"],
  ["ae58743c-16af-5043-b847-67e915751771", "1575-01-01", "In a revised edition of his book on brewing printed in Erfurt around 1575,", "ca. 1575"],
  ["af0f72ef-5abc-4a27-80ea-26a9050158d3", "1450-01-01", "Around 1450,", "ca. 1450"],
  ["4e43b51e-40f8-4464-9f28-ef856380d85c", "1300-01-01", "Around 1300,", "ca. 1300"],
  ["c95ae2d3-9f58-46ce-8ce8-f99ab25d0a62", "1266-01-01", "Around 1266,", "ca. 1266"],
  ["85849ab5-0d26-4983-b1ed-15a901c9d313", "1256-01-01", "Around 1256,", "ca. 1256"],
  ["f39a12cb-5195-4e19-8bc3-acde6e5cb595", "0900-01-01", "Around 900 CE,", "ca. 900"],
  ["0d943876-63b0-431e-9423-f7be93bac315", "0825-01-01", "Around 825 CE,", "ca. 825"],
  ["4ebea445-15c4-4cb1-8df7-f58316cbac52", "0800-01-01", "Around 800 CE,", "ca. 800"],
  ["f8df3828-d10e-43d2-88bd-633f246d3027", "0077-01-01", "Around 77 CE,", "ca. 77"],
  ["2e2ea2c0-6cc8-4b49-85db-a29643e01fc7", "0439-01-01 BC", "Around 440 BCE,", "ca. 440 BCE"],
  ["d88c67e8-ef4f-40e4-b108-78f5f7f43112", "0499-01-01 BC", "Around 500 BCE,", "ca. 500 BCE"],
  ["a7d4a5ee-3fe2-4cb2-b983-8de737baef1c", "1749-01-01 BC", "Around 1750 BCE,", "ca. 1750 BCE"],
  ["26d3c1eb-65c7-4435-a093-62210d38b1dc", "1999-01-01 BC", "Around 2000 BCE,", "ca. 2000 BCE"],
  ["3f0ebacd-a676-4dc9-b446-b4df87ad7f21", "2599-01-01 BC", "Around 2600 BCE,", "ca. 2600 BCE"],
  ["2cbe5856-3fcb-46f8-90c0-8ce512e8c529", "2999-01-01 BC", "Around 3000 BCE,", "ca. 3000 BCE"],
  ["98b750d7-80a1-4758-a099-5287187d5c72", "3099-01-01 BC", "Around 3100 BCE,", "ca. 3100 BCE"],
  ["65c93b99-3ee9-4260-a48c-e7675b335658", "3399-01-01 BC", "Around 3400 BCE,", "ca. 3400 BCE"],
] as const;

test("all reviewed year labels retain their uncertainty and chronology", () => {
  for (const [id, event_date, description, expected] of reviewedCases) {
    const event: TimelineEvent = {
      id, title: id, event_date, description, date_precision: "year",
      historical_year: null, image_url: null, created_at: null, sources: null,
    };
    const unqualified = { ...event, id: "unreviewed-comparison" };
    assert.equal(formatEventDate(event), expected, id);
    assert.equal(getEventTimelineYear(event), getEventTimelineYear(unqualified), id);
    assert.equal(getEventChronologicalSortValue(event), getEventChronologicalSortValue(unqualified), id);
    assert.equal(formatEventDate({ ...event, description: "Revised wording." }), formatEventDate(unqualified), id);
  }
});

const reviewedPeriods = [
  {
    id: "bab53528-6e19-4bfc-aff3-a9a9f097acaa",
    historical_year: -1650, event_date: null, date_precision: "year",
    description: "Around 1650 BCE,",
    expected: "ca. 1650 BCE", year: -1650,
  },
  {
    id: "7dcbe236-0020-488b-b56e-ea1c25fe6915",
    historical_year: -550, event_date: null, date_precision: "year",
    description: "Around 550 BCE,",
    expected: "ca. 550 BCE", year: -550,
  },
  {
    id: "fc8a0853-2dd0-4d20-b4d7-72508fcb93c5",
    historical_year: null, event_date: "1640-01-01", date_precision: "decade",
    description: "Maltsters in Derby appear to have begun drying malt with coke in place of straw around the 1640s.",
    expected: "ca. 1640s", year: 1640,
  },
  {
    id: "30c2c88a-a0af-4ddb-9c92-61726dd04126",
    historical_year: -9600, event_date: null, date_precision: "century",
    description: "During excavations at Göbekli Tepe in southeastern Anatolia, in modern-day Turkey, archaeologists uncovered six large limestone vessels",
    expected: "10th–9th millennia BCE", year: -9600,
  },
  {
    id: "c9287f0d-4968-491d-b6d8-abb83ce5e51d",
    historical_year: -6800, event_date: null, date_precision: "century",
    description: "By approximately 7000–6600 BCE, people at Jiahu in China’s Henan province",
    expected: "ca. 7000–6600 BCE", year: -6800,
  },
  {
    id: "8d3c9f41-6b72-4c8e-a6e5-1f9b27d043ac",
    historical_year: null, event_date: "3599-01-01 BC", date_precision: "decade",
    description: "Around 3600 BCE, brewers at Hierakonpolis in Upper Egypt",
    expected: "ca. 3600 BCE", year: -3600,
  },
  {
    id: "51cfd1be-6bb3-4187-8004-6de627ded7fc",
    historical_year: -8000, event_date: null, date_precision: "century",
    description: "Between approximately 8000 and 7000 BCE, people at Shangshan",
    expected: "ca. 8000–7000 BCE", year: -8000,
  },
  {
    id: "e466350c-db9b-4c1d-9e9e-8016c7377998",
    historical_year: -3200, event_date: null, date_precision: "century",
    description: "Between approximately 3400 and 2900 BCE, people at Mijiaya",
    expected: "ca. 3400–2900 BCE", year: -3200,
  },
  {
    id: "a4459550-4d30-4523-bc90-c4f67d9d1865",
    historical_year: 750, event_date: null, date_precision: "century",
    description: "During the Late Classic period, approximately 600–900 CE, vessels",
    expected: "ca. 600–900 CE", year: 750,
  },
  {
    id: "a4f60659-4ef1-47ee-b4db-96684c848acb",
    historical_year: null, event_date: "1400-01-01", date_precision: "year",
    description: "During the fourteenth century, beer became an important commodity",
    expected: "14th century", year: 1400,
  },
] as const;

test("reviewed periods display their full range while preserving chronology anchors", () => {
  for (const { expected, year, ...period } of reviewedPeriods) {
    const event: TimelineEvent = {
      ...period, title: period.id, image_url: null, created_at: null, sources: null,
    };
    assert.equal(formatEventDate(event), expected, event.id);
    assert.equal(formatEventDate({ ...event, description: `\n ${event.description}` }), expected, event.id);
    assert.equal(getEventTimelineYear(event), year, event.id);
    assert.equal(getEventChronologicalSortValue(event), year * 10_000 + 101, event.id);
  }
});

test("reviewed period labels expire when their identity, date, precision or opening changes", () => {
  for (const period of reviewedPeriods) {
    const event: TimelineEvent = {
      ...period, title: period.id, image_url: null, created_at: null, sources: null,
    };
    for (const changed of [
      { ...event, id: "another-entry" },
      { ...event, description: "Revised dating." },
      { ...event, description: null },
      { ...event, date_precision: "date" as const },
    ]) {
      assert.equal(getReviewedEventDateLabel(changed, period.year), undefined, event.id);
    }
    assert.equal(getReviewedEventDateLabel(event, period.year + 1), undefined, event.id);
  }
});

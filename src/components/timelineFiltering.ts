// components/timelineFiltering.ts
import {
  compareEventsChronologicallyAscending,
  compareEventsChronologicallyDescending,
  getEventYearRange,
} from "./timelineUtils";
import type { Tag, TimelineEvent } from "@/lib/types";
import { normalizeSearchText, searchSpellings } from "@/lib/searchText";
import { doesEventMatchStoryline } from "@/lib/eventStorylines";
import { getStorylineBySlug } from "@/lib/storylines";

export type TagFilterMode = "all" | "any";

// Keep ordinary prefixes useful while typing, but avoid "ale" in "Alex"
// and "USA" in "usage". Match plurals of the beer terms as well.
const wholeWordTerms = new Set(["ale", "ipa", "esb", "usa"]);

function searchWords(text: string): string[] {
  return text.match(/[\p{L}\p{N}]+/gu) ?? [];
}

function matchesWord(words: string[], token: string): boolean {
  if (wholeWordTerms.has(token)) {
    return words.includes(token) || (token !== "usa" && words.includes(token + "s"));
  }
  return words.some((word) => word.startsWith(token));
}

function createTimelineSearch(query: string, tagNamesById: Map<string, string>) {
  const tokens = searchWords(normalizeSearchText(query));
  if (!tokens.length) {
    // A symbol-only query such as "&" should still search for that literal.
    const literal = query.trim();
    return (event: TimelineEvent) =>
      !literal || event.title.includes(literal) || !!event.description?.includes(literal);
  }

  // Only a complete tag can supply words missing from the text. For example,
  // "United Kingdom" can match the tag, but "United" alone cannot.
  const phrase = ` ${tokens.join(" ")} `;
  const matchingTagWords = new Map<string, string[]>();
  function tagMatches(tag: Tag, token: string) {
    const name = tag.name || tagNamesById.get(tag.id) || "";
    let words = matchingTagWords.get(name);
    if (!words) {
      words = searchSpellings(name).flatMap((spelling) => {
        const parts = searchWords(spelling);
        return phrase.includes(` ${parts.join(" ")} `) ? parts : [];
      });
      matchingTagWords.set(name, words);
    }
    return words.includes(token);
  }

  return (event: TimelineEvent) => {
    const words = searchSpellings(`${event.title} ${event.description ?? ""}`).flatMap(searchWords);
    return tokens.every((token) =>
      matchesWord(words, token) || event.tags?.some((tag) => tagMatches(tag, token))
    );
  };
}

type FilterTimelineEventsArgs = {
  events: TimelineEvent[];
  activeCategory: string | null;
  startYear: number;
  endYear: number;
  selectedTagIds: string[];
  tagFilterMode?: TagFilterMode;
  isOldestFirst: boolean;
  searchQuery: string;
  storylineSlug?: string | null;
  urlTags?: Tag[];
};

export function filterTimelineEvents({
  events,
  activeCategory,
  startYear,
  endYear,
  selectedTagIds,
  tagFilterMode = "all",
  isOldestFirst,
  searchQuery,
  storylineSlug,
  urlTags = [],
}: FilterTimelineEventsArgs): TimelineEvent[] {
  const storyline = storylineSlug ? getStorylineBySlug(storylineSlug) : undefined;
  const tagNamesById = new Map(urlTags.map((tag) => [tag.id, tag.name]));
  const matchesSearch = createTimelineSearch(searchQuery, tagNamesById);
  const filtered = events.filter((event) => {
    if (storyline) {
      // The initial homepage preview has tag IDs but omits most tag names.
      const namedEvent = {
        ...event,
        tags: event.tags?.map((tag) => ({
          ...tag,
          name: tag.name || tagNamesById.get(tag.id) || "",
        })),
      };
      if (!doesEventMatchStoryline(namedEvent, storyline)) {
        return false;
      }
    }

    if (activeCategory && event.category !== activeCategory) {
      return false;
    }

    const range = getEventYearRange(event);
    if (!range || range[1] < startYear || range[0] > endYear) {
      return false;
    }

    if (selectedTagIds.length > 0) {
      const eventTagIds = (event.tags ?? []).map((tag) => tag.id);

      const matchesSelectedTags =
        tagFilterMode === "any"
          ? selectedTagIds.some((id) => eventTagIds.includes(id))
          : selectedTagIds.every((id) => eventTagIds.includes(id));

      if (!matchesSelectedTags) {
        return false;
      }
    }

    return matchesSearch(event);
  });

  return filtered.sort(
    isOldestFirst
      ? compareEventsChronologicallyAscending
      : compareEventsChronologicallyDescending
  );
}

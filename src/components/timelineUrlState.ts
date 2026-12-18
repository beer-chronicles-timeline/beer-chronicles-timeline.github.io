import type { TagFilterMode } from "./timelineFiltering";
import type { Tag } from "@/lib/types";
import { getStorylineBySlug } from "@/lib/storylines";

export type TimelineUrlState = {
  activeCategory: string | null;
  startYear: number;
  endYear: number;
  selectedTagIds: string[];
  tagFilterMode: TagFilterMode;
  searchQuery: string;
  isOldestFirst: boolean;
  storylineSlug: string | null;
};

type TimelineUrlOptions = {
  minYear: number;
  maxYear: number;
  urlTags: Tag[];
};

function clampYear(value: string | null, fallback: number, options: TimelineUrlOptions) {
  const parsed = Number.parseInt(value ?? "", 10);

  return Number.isNaN(parsed)
    ? fallback
    : Math.max(options.minYear, Math.min(options.maxYear, parsed));
}

export function parseTimelineUrlState(
  search: string | URLSearchParams,
  options: TimelineUrlOptions
): TimelineUrlState {
  const params =
    typeof search === "string" ? new URLSearchParams(search) : search;
  const tagNameToId = new Map(options.urlTags.map((tag) => [tag.name, tag.id]));
  // Old shared URLs joined names with commas, including commas inside a
  // single name. Prefer the longest known name at each position.
  const maxParts = options.urlTags.reduce(
    (max, tag) => Math.max(max, tag.name.split(",").length), 1
  );
  const selected = new Set<string>();
  for (const value of params.getAll("tags")) {
    const parts = value.split(",");
    for (let start = 0; start < parts.length; start++) {
      for (let end = Math.min(start + maxParts, parts.length); end > start; end--) {
        const id = tagNameToId.get(parts.slice(start, end).join(",").trim());
        if (id) {
          selected.add(id);
          start = end - 1;
          break;
        }
      }
    }
  }
  const selectedTagIds = [...selected];
  const parsedStartYear = clampYear(params.get("from"), options.minYear, options);
  const parsedEndYear = clampYear(params.get("to"), options.maxYear, options);

  return {
    activeCategory: params.get("category"),
    startYear: Math.min(parsedStartYear, parsedEndYear),
    endYear: Math.max(parsedStartYear, parsedEndYear),
    selectedTagIds,
    tagFilterMode:
      selectedTagIds.length > 0 && params.get("tagMode") === "any"
        ? "any"
        : "all",
    searchQuery: params.get("string") ?? "",
    isOldestFirst: params.get("order") === "oldest",
    storylineSlug: getStorylineBySlug(params.get("storyline") ?? "")?.slug ?? null,
  };
}

export function serializeTimelineUrlState(
  state: TimelineUrlState,
  currentSearch: string | URLSearchParams,
  options: TimelineUrlOptions
): string {
  const params =
    typeof currentSearch === "string"
      ? new URLSearchParams(currentSearch)
      : new URLSearchParams(currentSearch);
  const tagIdToName = new Map(options.urlTags.map((tag) => [tag.id, tag.name]));

  for (const name of ["category", "from", "to", "tags", "tagMode", "string", "order", "storyline"]) {
    params.delete(name);
  }

  if (state.activeCategory) params.set("category", state.activeCategory);
  if (state.startYear !== options.minYear) params.set("from", String(state.startYear));
  if (state.endYear !== options.maxYear) params.set("to", String(state.endYear));

  const tagNames = state.selectedTagIds
    .map((id) => tagIdToName.get(id))
    .filter((name): name is string => name !== undefined);

  if (tagNames.length > 0) {
    for (const name of tagNames) params.append("tags", name);
    if (state.tagFilterMode === "any") params.set("tagMode", "any");
  }

  const trimmedSearchQuery = state.searchQuery.trim();
  if (trimmedSearchQuery) params.set("string", trimmedSearchQuery);
  if (state.isOldestFirst) params.set("order", "oldest");
  if (state.storylineSlug && getStorylineBySlug(state.storylineSlug)) {
    params.set("storyline", state.storylineSlug);
  }

  return params.toString();
}

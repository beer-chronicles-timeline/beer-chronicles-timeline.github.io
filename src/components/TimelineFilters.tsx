// components/TimelineFilters.tsx
"use client";

import { useState, useEffect, useId, useRef, useMemo } from "react";
import YearRangeSlider from "./YearRangeSlider";
import type { Tag } from "@/lib/types";
import { normalizeSearchText, searchSpellings } from "@/lib/searchText";
import type { TagFilterMode } from "./timelineFiltering";

const CATEGORIES = [
  "All",
  "Laws",
  "Breweries",
  "Events",
  "People",
  "Science",
  "Styles",
  "Community",
];

type TimelineFiltersProps = {
  activeCategory: string | null;
  setActiveCategory: (category: string | null) => void;
  startYear: number;
  endYear: number;
  setStartYear: (year: number) => void;
  setEndYear: (year: number) => void;
  onYearAdjustingChange: (adjusting: boolean) => void;

  // Tags normally displayed in the manual dropdown
  allTags: Tag[];

  // Complete tag list for search and direct URL links
  urlTags?: Tag[];

  selectedTagIds: string[];
  setSelectedTagIds: (ids: string[]) => void;

  tagFilterMode: TagFilterMode;
  setTagFilterMode: (mode: TagFilterMode) => void;

  tagCounts?: Map<string, number>;
  minYear: number;
  maxYear: number;
};

export function TimelineFilters({
  activeCategory,
  setActiveCategory,
  startYear,
  endYear,
  setStartYear,
  setEndYear,
  onYearAdjustingChange,
  allTags,
  urlTags = allTags,
  selectedTagIds,
  setSelectedTagIds,
  tagFilterMode,
  setTagFilterMode,
  tagCounts,
  minYear,
  maxYear,
}: TimelineFiltersProps) {
  const [isTagDropdownOpen, setIsTagDropdownOpen] = useState(false);
  const [tagSearchQuery, setTagSearchQuery] = useState("");
  const tagDropdownId = useId();
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const tagButtonRef = useRef<HTMLButtonElement | null>(null);

  const toggleTag = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      const nextSelectedTagIds = selectedTagIds.filter(
        (id) => id !== tagId
      );

      setSelectedTagIds(nextSelectedTagIds);

      if (nextSelectedTagIds.length === 0) {
        setTagFilterMode("all");
      }
    } else {
      setSelectedTagIds([...selectedTagIds, tagId]);
    }
  };

  const clearTags = () => {
    setSelectedTagIds([]);
    setTagFilterMode("all");
  };

  const selectedCount = selectedTagIds.length;

  // Keep the normal visible tag list, but also display selected hidden tags.
  const dropdownTags = useMemo(() => {
    const visibleTagIds = new Set(allTags.map((tag) => tag.id));

    const selectedHiddenTags = urlTags.filter(
      (tag) =>
        selectedTagIds.includes(tag.id) &&
        !visibleTagIds.has(tag.id)
    );

    return [...selectedHiddenTags, ...allTags];
  }, [allTags, urlTags, selectedTagIds]);

  const tagSearchTokens = normalizeSearchText(tagSearchQuery).split(/\s+/).filter(Boolean);
  const matchingTags = tagSearchTokens.length === 0 ? dropdownTags : urlTags.filter((tag) => {
    const names = searchSpellings(tag.name);
    return tagSearchTokens.every((token) => names.some((name) => name.includes(token)));
  });

  useEffect(() => {
    if (!isTagDropdownOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;

      if (!dropdownRef.current) {
        return;
      }

      if (target && dropdownRef.current.contains(target)) {
        return;
      }

      setIsTagDropdownOpen(false);
    };

    const handleFocusOutside = (event: FocusEvent) => {
      const target = event.target as Node | null;

      if (!dropdownRef.current) {
        return;
      }

      if (target && dropdownRef.current.contains(target)) {
        return;
      }

      setIsTagDropdownOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      event.preventDefault();
      setIsTagDropdownOpen(false);
      tagButtonRef.current?.focus();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("focusin", handleFocusOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("focusin", handleFocusOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isTagDropdownOpen]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 justify-center">
        {CATEGORIES.map((cat) => {
          const isAll = cat === "All";
          const isActive =
            (isAll && !activeCategory) || activeCategory === cat;

          return (
            <button
              type="button"
              key={cat}
              onClick={() =>
                setActiveCategory(isAll ? null : cat)
              }
              aria-pressed={isActive}
              className={`min-h-10 px-3 py-1 text-sm rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2
${isActive ? "bg-gray-200 text-gray-900" : "hover:bg-gray-100"}`}
            >
              {cat}
            </button>
          );
        })}

        <div
          className="relative inline-block text-left"
          ref={dropdownRef}
        >
          <button
            ref={tagButtonRef}
            type="button"
            onClick={() => {
              setTagSearchQuery("");
              setIsTagDropdownOpen((open) => !open);
            }}
            aria-expanded={isTagDropdownOpen}
            aria-controls={isTagDropdownOpen ? tagDropdownId : undefined}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border bg-white px-3 py-1 text-sm transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2"
          >
            <span>Tags</span>

            {selectedCount > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-black text-white">
                {selectedCount}
              </span>
            )}

            <span className="text-xs text-gray-500">
              {isTagDropdownOpen ? "▲" : "▼"}
            </span>
          </button>

          {isTagDropdownOpen && (
            <div
              id={tagDropdownId}
              className="absolute right-0 mt-2 w-56 rounded-lg bg-white shadow-lg border z-20"
            >
              <div className="border-b px-3 py-2">
                <label htmlFor={`${tagDropdownId}-search`} className="sr-only">
                  Search tags
                </label>
                <input
                  id={`${tagDropdownId}-search`}
                  type="search"
                  value={tagSearchQuery}
                  onChange={(event) => setTagSearchQuery(event.target.value)}
                  placeholder="Search tags…"
                  className="h-10 w-full rounded-md border border-gray-300 px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 md:text-sm"
                />
                {tagCounts && (
                  <p className="mt-2 text-xs text-stone-600">Counts cover the full timeline.</p>
                )}
                <p role="status" className="mt-1 text-xs text-gray-600">
                  {tagSearchTokens.length > 0
                    ? `${matchingTags.length} matching ${matchingTags.length === 1 ? "tag" : "tags"}`
                    : ""}
                </p>
              </div>
              <div className="max-h-64 overflow-auto py-2">
                {matchingTags.length === 0 && (
                  <div className="px-3 py-2 text-xs text-gray-500">
                    {urlTags.length === 0
                      ? "No tags available"
                      : "No tags match your search."}
                  </div>
                )}

                {matchingTags.map((tag) => {
                  const checked = selectedTagIds.includes(tag.id);
                  const count = tagCounts?.get(tag.id) || 0;

                  return (
                    <label
                      key={tag.id}
                      className="flex min-h-10 cursor-pointer items-center justify-between gap-2 px-3 py-1.5 text-sm hover:bg-gray-50 focus-within:bg-gray-50"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-gray-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-1"
                          checked={checked}
                          onChange={() => toggleTag(tag.id)}
                        />

                        <span>{tag.name}</span>
                      </div>

                      {tagCounts && (
                        <span className="text-xs text-gray-600">
                          {count}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>

              {selectedCount > 0 && (
                <div className="border-t px-3 py-2 flex justify-between items-center">
                  <button
                    type="button"
                    onClick={clearTags}
                    className="min-h-10 px-1 text-xs text-gray-600 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-1"
                  >
                    Clear tags
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsTagDropdownOpen(false)}
                    className="min-h-10 px-1 text-xs font-medium text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-1"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedCount > 1 && (
        <fieldset className="flex min-w-0 flex-wrap justify-center gap-1">
          <legend className="sr-only">Match selected tags</legend>
          {(["all", "any"] as const).map((mode) => (
            <label
              key={mode}
              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-3 text-sm text-stone-800 hover:bg-stone-100 has-checked:bg-stone-200 has-focus-visible:ring-2 has-focus-visible:ring-stone-500 has-focus-visible:ring-offset-2"
            >
              <input
                type="radio"
                name={`${tagDropdownId}-mode`}
                checked={tagFilterMode === mode}
                onChange={() => setTagFilterMode(mode)}
                className="h-4 w-4 accent-stone-800"
              />
              {mode === "all" ? "Match all tags" : "Match any tag"}
            </label>
          ))}
        </fieldset>
      )}

      <YearRangeSlider
        startYear={startYear}
        endYear={endYear}
        setStartYear={setStartYear}
        setEndYear={setEndYear}
        onAdjustingChange={onYearAdjustingChange}
        minYear={minYear}
        maxYear={maxYear}
      />
    </div>
  );
}

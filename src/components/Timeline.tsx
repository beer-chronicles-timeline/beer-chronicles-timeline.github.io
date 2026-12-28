// components/Timeline.tsx
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { TimelineFiltersWrapper } from "./TimelineFiltersWrapper";
import EventCard from "./EventCard";
import {
  filterTimelineEvents,
  type TagFilterMode,
} from "./timelineFiltering";
import { getRelatedEvents } from "./timelineUtils";
import {
  parseTimelineUrlState,
  serializeTimelineUrlState,
  type TimelineUrlState,
} from "./timelineUrlState";
import { copyText } from "@/lib/copyText";
import { getEventPath } from "@/lib/eventUrls";
import type { TimelineEvent, Tag } from "@/lib/types";
import { loadTimelineIndex } from "@/lib/timelineLoading";
import { getStorylineBySlug, getStorylineHref } from "@/lib/storylines";
import { getConnectedEvents } from "@/lib/eventConnections";

const TimelineModal = dynamic(() => import("./TimelineModal"), {
  ssr: false,
});

type TimelineProps = {
  events: TimelineEvent[];
  totalEventCount?: number;

  // Tags shown in the manual dropdown
  allTags: Tag[];

  // Complete tag list used for direct URL links
  urlTags: Tag[];

  minYear: number;
  maxYear: number;
};

const SEARCH_DEBOUNCE_MS = 250;
const RESULTS_ANNOUNCEMENT_DEBOUNCE_MS = 500;
const INITIAL_RENDERED_EVENT_COUNT = 60;
const RENDERED_EVENT_BATCH_SIZE = 60;

type TimelineSearchProps = {
  value: string;
  onChange: (value: string) => void;
};

function TimelineSearch({ value, onChange }: TimelineSearchProps) {
  const [edit, setEdit] = useState({
    baseValue: value,
    draftValue: value,
  });
  const draftValue =
    edit.baseValue === value ? edit.draftValue : value;

  useEffect(() => {
    if (draftValue === value) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      onChange(draftValue);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [draftValue, value, onChange]);

  const clearSearch = () => {
    setEdit({ baseValue: value, draftValue: "" });
    onChange("");
  };

  return (
    <div className="relative">
      <input
        type="text"
        aria-label="Search timeline"
        placeholder="Search..."
        value={draftValue}
        onChange={(event) =>
          setEdit({
            baseValue: value,
            draftValue: event.target.value,
          })
        }
        className="h-10 w-36 rounded-full border border-gray-300 bg-white px-3 py-1 pr-10 text-base md:text-sm text-stone-700 outline-none placeholder:text-gray-500 focus:border-transparent focus:ring-2 focus:ring-stone-500"
      />

      {draftValue && (
        <button
          type="button"
          onClick={clearSearch}
          className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-xs text-gray-500 hover:bg-stone-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500"
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export default function Timeline({
  events,
  totalEventCount = events.length,
  allTags,
  urlTags,
  minYear,
  maxYear,
}: TimelineProps) {
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const resultCountRef = useRef<HTMLDivElement>(null);
  const [filterRevision, setFilterRevision] = useState(0);
  const [yearRevision, setYearRevision] = useState(0);
  const copyFeedbackTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [selection, setSelection] = useState<{
    id: string;
    origin: "timeline" | "related" | "random";
  } | null>(null);
  const [completeEvents, setCompleteEvents] = useState<TimelineEvent[] | null>(
    null
  );
  const [sourceRevisions, setSourceRevisions] = useState<Record<string, string>>({});
  const completeEventsPromiseRef = useRef<Promise<TimelineEvent[]> | null>(null);
  const [completeEventsStatus, setCompleteEventsStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [isRollingRandom, setIsRollingRandom] = useState(false);

  const [activeCategory, setActiveCategory] = useState<
    string | null
  >(null);
  const [startYear, setStartYear] = useState(minYear);
  const [endYear, setEndYear] = useState(maxYear);
  const [isAdjustingYears, setIsAdjustingYears] = useState(false);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    []
  );
  const [tagFilterMode, setTagFilterMode] = useState<TagFilterMode>("all");
  const [isOldestFirst, setIsOldestFirst] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [storylineSlug, setStorylineSlug] = useState<string | null>(null);
  const activeStoryline = storylineSlug
    ? getStorylineBySlug(storylineSlug)
    : undefined;
  const [hasRestoredUrlState, setHasRestoredUrlState] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState("");
  const [resultsAnnouncement, setResultsAnnouncement] = useState("");
  const hasInitializedResultsAnnouncementRef = useRef(false);

  useEffect(
    () => () => {
      if (copyFeedbackTimerRef.current) {
        clearTimeout(copyFeedbackTimerRef.current);
      }
    },
    []
  );

  const loadCompleteEvents = useCallback(() => {
    if (!completeEventsPromiseRef.current) {
      setCompleteEventsStatus("loading");
      completeEventsPromiseRef.current = loadTimelineIndex()
        .then((data) => {
          const { events, sourceRevisions } = data;
          setCompleteEvents(events);
          setSourceRevisions(sourceRevisions ?? {});
          setCompleteEventsStatus("ready");
          return events;
        })
        .catch((error) => {
          completeEventsPromiseRef.current = null;
          setCompleteEventsStatus("error");
          throw error;
        });
    }

    return completeEventsPromiseRef.current;
  }, []);

  useEffect(() => {
    void loadCompleteEvents().catch(() => {
      // Preview links remain available if loading the full timeline fails.
    });
  }, [loadCompleteEvents]);

  const timelineEvents = completeEvents ?? events;

  const applyUrlState = useCallback((state: TimelineUrlState) => {
    // Discard pending search and year drafts when replacing the whole view.
    setFilterRevision((revision) => revision + 1);
    setIsAdjustingYears(false);
    setActiveCategory(state.activeCategory);
    setStartYear(state.startYear);
    setEndYear(state.endYear);
    setSelectedTagIds(state.selectedTagIds);
    setTagFilterMode(state.tagFilterMode);
    setSearchQuery(state.searchQuery);
    setIsOldestFirst(state.isOldestFirst);
    setStorylineSlug(state.storylineSlug);
  }, []);

  const readUrlState = useCallback(
    (search: string) =>
      parseTimelineUrlState(search, { minYear, maxYear, urlTags }),
    [minYear, maxYear, urlTags]
  );

  useEffect(() => {
    const restoreInitialStateFrame = window.requestAnimationFrame(() => {
      applyUrlState(readUrlState(window.location.search));
      setHasRestoredUrlState(true);
    });

    const restoreTimelineViewFromUrl = () => {
      applyUrlState(readUrlState(window.location.search));
    };

    window.addEventListener("popstate", restoreTimelineViewFromUrl);

    return () => {
      window.cancelAnimationFrame(restoreInitialStateFrame);
      window.removeEventListener("popstate", restoreTimelineViewFromUrl);
    };
  }, [applyUrlState, readUrlState]);

  const getFilteredUrl = useCallback(() => {
    const queryString = serializeTimelineUrlState(
      {
        activeCategory,
        startYear,
        endYear,
        selectedTagIds,
        tagFilterMode,
        searchQuery,
        isOldestFirst,
        storylineSlug,
      },
      window.location.search,
      { minYear, maxYear, urlTags }
    );
    return (queryString ? `/?${queryString}` : "/") + window.location.hash;
  }, [
    activeCategory,
    startYear,
    endYear,
    selectedTagIds,
    tagFilterMode,
    searchQuery,
    isOldestFirst,
    storylineSlug,
    minYear,
    maxYear,
    urlTags,
  ]);

  useEffect(() => {
    // Keep filtering live, but write history only once per drag or held key.
    // WebKit can reject frequent writes, including the router's own updates.
    if (!hasRestoredUrlState || isAdjustingYears) return;

    const newUrl = getFilteredUrl();
    const currentUrl = window.location.pathname + window.location.search + window.location.hash;
    if (newUrl === currentUrl) return;

    try {
      window.history.replaceState(null, "", newUrl);
    } catch (error) {
      // The timeline and its share link still work if the browser blocks history.
      if (!(error instanceof DOMException && error.name === "SecurityError")) throw error;
    }
  }, [getFilteredUrl, hasRestoredUrlState, isAdjustingYears]);

  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>();

    urlTags.forEach((tag) => {
      counts.set(tag.id, 0);
    });

    timelineEvents.forEach((event) => {
      event.tags?.forEach((tag) => {
        counts.set(tag.id, (counts.get(tag.id) || 0) + 1);
      });
    });

    return counts;
  }, [timelineEvents, urlTags]);

  const filteredEvents = useMemo(
    () =>
      filterTimelineEvents({
        events: timelineEvents,
        activeCategory,
        startYear,
        endYear,
        selectedTagIds,
        tagFilterMode,
        isOldestFirst,
        searchQuery,
        storylineSlug,
        urlTags,
      }),
    [
      timelineEvents,
      activeCategory,
      startYear,
      endYear,
      selectedTagIds,
      tagFilterMode,
      isOldestFirst,
      searchQuery,
      storylineSlug,
      urlTags,
    ]
  );

  const renderWindowKey = useMemo(
    () =>
      JSON.stringify([
        activeCategory,
        startYear,
        endYear,
        selectedTagIds,
        tagFilterMode,
        isOldestFirst,
        searchQuery,
        storylineSlug,
      ]),
    [
      activeCategory,
      startYear,
      endYear,
      selectedTagIds,
      tagFilterMode,
      isOldestFirst,
      searchQuery,
      storylineSlug,
    ]
  );
  const [renderWindow, setRenderWindow] = useState({
    key: renderWindowKey,
    count: INITIAL_RENDERED_EVENT_COUNT,
  });
  const renderedEventCount =
    renderWindow.key === renderWindowKey
      ? renderWindow.count
      : INITIAL_RENDERED_EVENT_COUNT;
  const renderedEvents = filteredEvents.slice(0, renderedEventCount);
  const hasMoreEvents = renderedEvents.length < filteredEvents.length;

  const showMoreEvents = useCallback(() => {
    setRenderWindow((currentWindow) => ({
      key: renderWindowKey,
      count:
        (currentWindow.key === renderWindowKey
          ? currentWindow.count
          : INITIAL_RENDERED_EVENT_COUNT) +
        RENDERED_EVENT_BATCH_SIZE,
    }));
  }, [renderWindowKey]);

  useEffect(() => {
    const target = loadMoreRef.current;

    if (!target || !hasMoreEvents || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          showMoreEvents();
        }
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [hasMoreEvents, renderedEvents.length, showMoreEvents]);

  const totalEvents = totalEventCount;
  const showingCount = filteredEvents.length;
  const isCollectionIncomplete = !completeEvents && events.length < totalEvents;
  const areResultsIncomplete =
    isCollectionIncomplete || (!completeEvents && searchQuery.trim() !== "");
  const loadingStatusMessage = isCollectionIncomplete
    ? completeEventsStatus === "error"
      ? `The full timeline could not load. Only ${events.length} of ${totalEvents} events are available; filter results may be incomplete.`
      : "Loading the full timeline. Results may be incomplete."
    : completeEventsStatus === "error"
      ? "Full-text search is unavailable. Results only cover titles and short summaries."
      : "Loading full-text search. Results may be incomplete.";

  useEffect(() => {
    if (!hasInitializedResultsAnnouncementRef.current) {
      hasInitializedResultsAnnouncementRef.current = true;
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setResultsAnnouncement(
        areResultsIncomplete
          ? `Found ${showingCount} matching events so far. Results are incomplete.`
          : showingCount === 0
            ? "No events match your filters."
            : `Showing ${showingCount} of ${totalEvents} events.`
      );
    }, RESULTS_ANNOUNCEMENT_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [renderWindowKey, showingCount, totalEvents, areResultsIncomplete]);

  const activeFilters: { key: string; label: string; remove: () => void }[] = [];
  if (activeCategory) {
    activeFilters.push({
      key: "category", label: activeCategory, remove: () => setActiveCategory(null),
    });
  }
  for (const id of selectedTagIds) {
    const tag = urlTags.find((candidate) => candidate.id === id);
    if (!tag) continue;
    activeFilters.push({
      key: `tag-${id}`, label: `Tag: ${tag.name}`,
      remove: () => {
        setSelectedTagIds(selectedTagIds.filter((selected) => selected !== id));
        if (selectedTagIds.length === 1) setTagFilterMode("all");
      },
    });
  }
  if (startYear !== minYear || endYear !== maxYear) {
    const yearLabel = (year: number) => year < 0 ? `${-year} BCE` : String(year);
    activeFilters.push({
      key: "years", label: `${yearLabel(startYear)}–${yearLabel(endYear)}`,
      remove: () => {
        setStartYear(minYear);
        setEndYear(maxYear);
        setIsAdjustingYears(false);
        setYearRevision((revision) => revision + 1);
      },
    });
  }
  if (searchQuery.trim()) {
    activeFilters.push({
      key: "search", label: `Search: ${searchQuery.trim()}`, remove: () => setSearchQuery(""),
    });
  }
  const hasActiveFilters = !!activeStoryline || activeFilters.length > 0;

  const completeEventById = useMemo(
    () => new Map(completeEvents?.map((event) => [event.id, event]) ?? []),
    [completeEvents]
  );
  const modalEvent = selection ? completeEventById.get(selection.id) : null;
  // Suggestions may fall outside the current filters. Only offer neighbors
  // when the entry has a position in the reader's current timeline.
  const selectedEventIndex = selection && selection.origin !== "random"
    ? filteredEvents.findIndex((event) => event.id === selection.id)
    : -1;
  const relatedEvents = modalEvent
    ? getRelatedEvents(modalEvent, timelineEvents)
    : [];
  const connectedEvents = modalEvent
    ? getConnectedEvents(modalEvent, completeEvents ?? [])
    : [];

  const handleOpenModal = async (event: TimelineEvent) => {
    try {
      await loadCompleteEvents();
      setSelection({ id: event.id, origin: "timeline" });
    } catch {
      window.location.assign(getEventPath(
        event.id,
        event.title
      ));
    }
  };

  const handleOpenRelatedEvent = (event: TimelineEvent) => {
    setSelection({ id: event.id, origin: "related" });
  };

  const handleCloseModal = () => {
    setSelection(null);
  };

  const handleOpenFilterLink = (href: string) => {
    const url = new URL(href, window.location.origin);
    applyUrlState(readUrlState(url.search));

    handleCloseModal();
    // A deliberate modal filter link creates a history entry; subsequent
    // control edits replace it. Popstate restores the earlier filter state.
    window.history.pushState(null, "", href);
  };

  const openNeighbor = (offset: -1 | 1) => {
    if (selectedEventIndex < 0) return;
    const neighbor = filteredEvents[selectedEventIndex + offset];
    if (neighbor) setSelection({ id: neighbor.id, origin: "timeline" });
  };

  const handleRandomEvent = () => {
    if (timelineEvents.length === 0 || isRollingRandom) {
      return;
    }

    setIsRollingRandom(true);

    window.setTimeout(async () => {
      let discoveryEvents: TimelineEvent[];

      try {
        discoveryEvents = await loadCompleteEvents();
      } catch {
        setIsRollingRandom(false);
        return;
      }
      const randomIndex = Math.floor(
        Math.random() * discoveryEvents.length
      );

      setSelection({ id: discoveryEvents[randomIndex].id, origin: "random" });
      setIsRollingRandom(false);
    }, 350);
  };

  const toggleOrder = () => {
    setIsOldestFirst((currentValue) => !currentValue);
  };

  const copyFilteredView = async () => {
    const copied = await copyText(new URL(getFilteredUrl(), window.location.origin).href);
    setCopyFeedback(copied ? "Link copied" : "Unable to copy link");

    if (copyFeedbackTimerRef.current) {
      clearTimeout(copyFeedbackTimerRef.current);
    }

    copyFeedbackTimerRef.current = setTimeout(
      () => setCopyFeedback(""),
      2500
    );
  };

  return (
    <>
      <noscript>
        <style>{`
          .timeline-interactive-control {
            display: none !important;
          }
        `}</style>

        <section
          className="mx-auto mb-4 w-full max-w-4xl rounded-xl border border-stone-200 bg-white px-6 py-5 text-center shadow-sm"
          aria-labelledby="timeline-no-javascript-heading"
        >
          <h2
            id="timeline-no-javascript-heading"
            className="font-serif text-xl font-semibold text-stone-900"
          >
            Explore the timeline without JavaScript
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Interactive filters and additional timeline entries require
            JavaScript. You can still explore the {renderedEvents.length}
            {" "}entries below or browse{" "}
            <Link href="/storylines" className="font-medium underline">
              Beer Storylines
            </Link>
            .
          </p>

          <p className="mt-2 text-sm font-medium text-stone-700">
            {totalEvents} events in total
          </p>
        </section>
      </noscript>

      <section
        id="timeline-controls"
        aria-label="Timeline exploration controls"
        data-timeline-ready={hasRestoredUrlState ? "true" : "false"}
        className="timeline-interactive-control mx-auto mb-4 w-full max-w-4xl border-y border-stone-200 py-2"
      >
        {/* URL restoration must finish before any filter can accept edits. */}
        <fieldset disabled={!hasRestoredUrlState} inert={!hasRestoredUrlState} className="min-w-0">
          <p
            className="sr-only"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {resultsAnnouncement}
          </p>
          {activeStoryline && (
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2 border-b border-stone-200 pb-3 text-sm text-stone-700">
              <span>
                Storyline:{" "}
                <Link
                  href={getStorylineHref(activeStoryline)}
                  className="font-medium underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500"
                >
                  {activeStoryline.title}
                </Link>
              </span>
              <button
                type="button"
                onClick={() => {
                  setStorylineSlug(null);
                  resultCountRef.current?.focus();
                }}
                className="min-h-11 rounded-full border border-stone-300 px-3 text-sm hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500"
              >
                Clear Storyline
              </button>
            </div>
          )}
          <TimelineFiltersWrapper
            key={`${filterRevision}-${yearRevision}`}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            startYear={startYear}
            endYear={endYear}
            setStartYear={setStartYear}
            setEndYear={setEndYear}
            onYearAdjustingChange={setIsAdjustingYears}
            allTags={allTags}
            urlTags={urlTags}
            selectedTagIds={selectedTagIds}
            setSelectedTagIds={setSelectedTagIds}
            tagFilterMode={tagFilterMode}
            setTagFilterMode={setTagFilterMode}
            tagCounts={isCollectionIncomplete ? undefined : tagCounts}
            minYear={minYear}
            maxYear={maxYear}
          />

          <div className="mt-3 flex flex-col items-center justify-center gap-2 border-t border-stone-200 pt-3 md:flex-row md:gap-3">
            <div className="flex w-full justify-center md:w-auto">
              <div
                ref={resultCountRef}
                tabIndex={-1}
                className="whitespace-nowrap rounded-full bg-stone-100 px-4 py-1 text-sm text-stone-700 focus-visible:outline-2 focus-visible:outline-stone-500"
              >
                {hasActiveFilters || areResultsIncomplete ? (
                  <>
                    {areResultsIncomplete
                      ? hasActiveFilters ? "Found so far" : "Loaded"
                      : "Showing"}{" "}
                    <span className="font-semibold">
                      {showingCount}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold">
                      {totalEvents}
                    </span>{" "}
                    events
                  </>
                ) : (
                  <>
                    <span className="font-semibold">
                      {totalEvents}
                    </span>{" "}
                    events in total
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <TimelineSearch
                key={filterRevision}
                value={searchQuery}
                onChange={setSearchQuery}
              />

              <button
                onClick={toggleOrder}
                className="flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-stone-100 px-4 py-1 text-sm text-stone-700 transition hover:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2"
                aria-label={
                  isOldestFirst ? "Oldest first" : "Newest first"
                }
              >
                <span>{isOldestFirst ? "↑" : "↓"}</span>
                <span>
                  {isOldestFirst
                    ? "Oldest first"
                    : "Newest first"}
                </span>
              </button>

              {(hasActiveFilters || isOldestFirst) && (
                <button
                  type="button"
                  onClick={copyFilteredView}
                  className="flex min-h-10 items-center whitespace-nowrap rounded-full border border-stone-300 bg-white px-4 py-1 text-sm font-medium text-stone-600 transition hover:border-stone-400 hover:bg-stone-100 hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2"
                >
                  Copy filtered view
                </button>
              )}
              <button
                onClick={handleRandomEvent}
                disabled={timelineEvents.length === 0 || isRollingRandom}
                className="timeline-interactive-control flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-400 text-accent-foreground shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-500 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 md:fixed md:bottom-24 md:right-6 md:z-40 md:h-auto md:min-h-11 md:w-auto md:rounded-full md:px-5 md:py-3"
                aria-label="Surprise Me – Open random event"
                title="Surprise Me – Open random event"
              >
                <span
                  className={`text-xl md:mr-2 ${
                    isRollingRandom ? "animate-spin motion-reduce:animate-none" : ""
                  }`}
                >
                  🎲
                </span>

                <span className="hidden text-sm font-semibold md:inline">
                  {isRollingRandom
                    ? "Rolling..."
                    : "Surprise Me"}
                </span>
              </button>
            </div>

            <span aria-live="polite" className="text-sm text-stone-500">
              {copyFeedback}
            </span>
          </div>
          {hasActiveFilters && (
            <div role="group" aria-label="Active filters" className="mt-2 flex flex-wrap items-center justify-center gap-2">
              {activeFilters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  aria-label={`Remove filter: ${filter.label}`}
                  onClick={(event) => {
                    const next = event.currentTarget.nextElementSibling;
                    if (next instanceof HTMLButtonElement && (activeFilters.length > 1 || activeStoryline)) {
                      next.focus();
                    } else {
                      resultCountRef.current?.focus();
                    }
                    filter.remove();
                  }}
                  className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-full bg-stone-100 px-3 py-1 text-left text-sm text-stone-800 hover:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500"
                >
                  <span className="min-w-0 wrap-anywhere">{filter.label}</span>
                  <span aria-hidden="true">×</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  applyUrlState({ ...readUrlState(""), isOldestFirst });
                  resultCountRef.current?.focus();
                }}
                className="min-h-10 rounded-full px-3 text-sm font-medium text-stone-700 underline underline-offset-2 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500"
              >
                Clear all filters
              </button>
            </div>
          )}
        </fieldset>
      </section>

      {((areResultsIncomplete && (hasActiveFilters || isOldestFirst)) || completeEventsStatus === "error") && (
        <div className="timeline-interactive-control my-4 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
          <p role="status">{loadingStatusMessage}</p>
          {completeEventsStatus === "error" && (
            <button
              type="button"
              onClick={() => { void loadCompleteEvents().catch(() => {}); }}
              className="mt-2 min-h-11 rounded-full border border-stone-400 bg-white px-4 font-medium hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2"
            >
              {isCollectionIncomplete ? "Retry loading timeline" : "Retry full-text search"}
            </button>
          )}
        </div>
      )}

      {filteredEvents.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-lg text-stone-600">
            {areResultsIncomplete
              ? "No matches in the loaded entries."
              : "No events match your filters."}
          </p>

          <p className="mt-2 text-sm text-stone-600">
            {areResultsIncomplete
              ? isCollectionIncomplete
                ? "The full timeline must load before these results are complete."
                : "Full entry text must load before the search is complete."
              : "Try adjusting the category, year range, tags, or search term."}
          </p>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-4 top-0 h-full w-1.5 -translate-x-1/2 bg-gray-300 md:left-1/2"></div>

          <ol
            className="m-0 flex list-none flex-col gap-0 p-0"
            aria-label="Beer history timeline"
          >
            {renderedEvents.map((event, index) => {
              const isLeft = index % 2 === 0;

              return (
                <li
                  key={event.id}
                  className="relative flex w-full items-start pb-5 last:pb-0 md:-mt-8 md:items-center md:pb-0 md:first:mt-0"
                >
                  <div
                    className={
                      isLeft
                        ? "flex w-full pl-10 pr-1 md:w-1/2 md:justify-end md:pl-0 md:pr-7"
                        : "hidden md:flex md:w-1/2 md:justify-end md:pr-7"
                    }
                  >
                    {isLeft && (
                      <EventCard
                        event={event}
                        onClick={() =>
                          handleOpenModal(event)
                        }
                      />
                    )}
                  </div>

                  <div className="absolute left-4 top-6 flex w-0 justify-center md:relative md:left-auto md:top-auto">
                    <div className="absolute left-1/2 z-10 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black md:translate-y-0"></div>
                  </div>

                  <div className="absolute left-4 top-6 h-px w-6 bg-gray-300 md:hidden"></div>

                  <div
                    className={
                      isLeft
                        ? "hidden md:flex md:w-1/2 md:justify-start md:pl-7"
                        : "flex w-full pl-10 pr-1 md:w-1/2 md:justify-start md:pl-7 md:pr-0"
                    }
                  >
                    {!isLeft && (
                      <EventCard
                        event={event}
                        onClick={() =>
                          handleOpenModal(event)
                        }
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          {hasMoreEvents && (
            <div
              ref={loadMoreRef}
              className="timeline-interactive-control relative z-10 flex justify-center bg-stone-50/90 py-6"
            >
              <button
                type="button"
                onClick={showMoreEvents}
                className="min-h-11 rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-medium text-stone-700 shadow-sm transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2"
              >
                Show more events
                <span className="sr-only">
                  {`, ${filteredEvents.length - renderedEvents.length} remaining`}
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {modalEvent && (
        <TimelineModal
          event={modalEvent}
          sourceRevision={sourceRevisions[modalEvent.id]}
          relatedEvents={relatedEvents}
          connectedEvents={connectedEvents}
          onOpenRelatedEvent={handleOpenRelatedEvent}
          onOpenFilterLink={handleOpenFilterLink}
          onClose={handleCloseModal}
          onNext={() => openNeighbor(1)}
          onPrev={() => openNeighbor(-1)}
          hasNext={selectedEventIndex >= 0 && selectedEventIndex < filteredEvents.length - 1}
          hasPrev={selectedEventIndex > 0}
          isRandomDiscovery={selection?.origin === "random"}
        />
      )}
    </>
  );
}

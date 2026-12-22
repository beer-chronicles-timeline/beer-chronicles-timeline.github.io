import type { TimelineEvent } from "./types";

type ReviewedEventConnection = {
  earlierEventId: string;
  laterEventId: string;
  earlierLabel: string;
  laterLabel: string;
  sourceUrl: string;
};

export type ConnectedEvent = {
  event: TimelineEvent;
  label: string;
};

// Editorial relationships require individual human review. Do not infer new
// connections from shared titles, tags, dates, or locations.
const REVIEWED_EVENT_CONNECTIONS: readonly ReviewedEventConnection[] = [
  {
    // Approved Cosmic Day proposal: the brewery's founding and its later
    // single-hop release event are distinct milestones of the same brewery.
    earlierEventId: "d94fbc2f-8337-42ae-a55a-f61e7598a151",
    laterEventId: "728a4a34-3b29-4011-90ad-3c0cb5bc6f17",
    earlierLabel: "Brewery behind Cosmic Day",
    laterLabel: "Cosmic Day and the Cosmic Series",
    sourceUrl: "https://www.biereacademy.com/cosmic-days/",
  },
  {
    // Approved Union pair: continuity of premises, not uninterrupted operation
    // or corporate identity. The source is also cited by both published entries.
    earlierEventId: "052dddfe-48d9-4d9c-874c-6cced052d10e",
    laterEventId: "416e2437-3334-453f-8e11-77b3000572a2",
    earlierLabel: "Earlier history at the same site",
    laterLabel: "Later history at the same site",
    sourceUrl: "https://brauerei-bremen.de/union-brauerei/",
  },
  {
    // A comparison of beer rating platforms, with no corporate succession implied.
    earlierEventId: "92c22e47-5e44-4287-8741-57102f7b5b64",
    laterEventId: "7eae534c-aaae-4609-8054-2710a92c7c22",
    earlierLabel: "Earlier beer rating community",
    laterLabel: "Later beer rating app",
    sourceUrl: "https://beertoday.co.uk/2025/01/25/ratebeer-closing-0125/",
  },
  // Documented comparisons and shared histories, without assuming direct descent.
  {
    earlierEventId: "acf5384e-b029-5af1-84bc-2354a3778b4c",
    laterEventId: "9b5802fc-3287-4b18-9546-a70cc951849e",
    earlierLabel: "Earlier Munich wheat bock",
    laterLabel: "Schneider’s dark Weizenbock",
    sourceUrl: "https://dingler.bbaw.de/articles/ar181037.html",
  },
  {
    earlierEventId: "d9d5c688-a620-420b-b038-6a7aa77b1f5b",
    laterEventId: "9b5802fc-3287-4b18-9546-a70cc951849e",
    earlierLabel: "The founding of Schneider",
    laterLabel: "Aventinus joins the range",
    sourceUrl: "https://web.archive.org/web/20260518004959/http://schneider-weisse.de/en/node/16",
  },
  {
    earlierEventId: "b9535694-5de2-5ada-b95a-53851924e665",
    laterEventId: "6a150c10-9f1b-5d84-b428-65fd4bed22d5",
    earlierLabel: "Clear wheat beer at Farny",
    laterLabel: "Cloudy Hefeweizen at Maisel",
    sourceUrl: "https://www.bayerisches-bier.de/bier-wissen/weiss-und-weizenbier/",
  },
  {
    earlierEventId: "4ef65a2b-3d91-4c87-b026-7189e54ca631",
    laterEventId: "0d91a8c0-bbe6-5aeb-993a-d0d0fa41816c",
    earlierLabel: "The revival begins",
    laterLabel: "Wheat beer leads Bavarian production",
    sourceUrl: "https://www.bayerisches-bier.de/bier-wissen/weiss-und-weizenbier/",
  },
  {
    earlierEventId: "9b5802fc-3287-4b18-9546-a70cc951849e",
    laterEventId: "9cbad29b-72c9-5a7a-b3eb-ab6cdad3719d",
    earlierLabel: "A dark Weizenbock",
    laterLabel: "A pale Weizenbock",
    sourceUrl: "https://www.bjcp.org/style/2021/10/10C/weizenbock/",
  },
];

export function getConnectedEvents(
  currentEvent: TimelineEvent,
  publishedEvents: readonly TimelineEvent[]
): ConnectedEvent[] {
  const eventById = new Map(publishedEvents.map((event) => [event.id, event]));
  const connections = new Map<string, ConnectedEvent>();

  for (const connection of REVIEWED_EVENT_CONNECTIONS) {
    const isEarlier = currentEvent.id === connection.earlierEventId;
    const isLater = currentEvent.id === connection.laterEventId;
    if (!isEarlier && !isLater) continue;

    const targetId = isEarlier ? connection.laterEventId : connection.earlierEventId;
    const event = eventById.get(targetId);
    // Missing/unpublished targets must not produce a card or an empty section.
    if (!event || event.id === currentEvent.id) continue;

    connections.set(event.id, {
      event,
      label: isEarlier ? connection.laterLabel : connection.earlierLabel,
    });
  }

  return Array.from(connections.values());
}

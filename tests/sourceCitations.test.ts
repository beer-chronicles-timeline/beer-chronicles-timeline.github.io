import assert from "node:assert/strict";
import test from "node:test";
import {
  getSourceLinkLabel,
  getSourceLinkRel,
  normalizeSourceUrl,
  parseSourceCitations,
} from "../src/lib/sourceCitations.ts";

test("pairs a citation paragraph with its following URL", () => {
  assert.deepEqual(
    parseSourceCitations(
      'Author. "Article title."\n\nhttps://example.com/article'
    ),
    [
      {
        text: ['Author. "Article title."'],
        urls: ["https://example.com/article"],
      },
    ]
  );
});

test("keeps multi-line bibliographic text with its URL", () => {
  assert.deepEqual(
    parseSourceCitations(
      'Author. "Article title."\nJournal, 2026.\nhttps://example.com/article'
    ),
    [
      {
        text: ['Author. "Article title."', "Journal, 2026."],
        urls: ["https://example.com/article"],
      },
    ]
  );
});

test("removes a complete inline URL from the displayed citation text", () => {
  assert.deepEqual(
    parseSourceCitations(
      'Publisher. "Article." https://example.com/path/'
    ),
    [
      {
        text: ['Publisher. "Article."'],
        urls: ["https://example.com/path/"],
      },
    ]
  );
});

test("preserves balanced parentheses at the end of source URLs", () => {
  assert.deepEqual(
    parseSourceCitations(
      "Wikipedia. La Trappe.\nhttps://de.wikipedia.org/wiki/La_Trappe_(Biermarke)\n\nWikipedia. Löwenbrauerei.\nhttps://de.wikipedia.org/wiki/Löwenbrauerei_(Trier)"
    ),
    [
      {
        text: ["Wikipedia. La Trappe."],
        urls: ["https://de.wikipedia.org/wiki/La_Trappe_(Biermarke)"],
      },
      {
        text: ["Wikipedia. Löwenbrauerei."],
        urls: ["https://de.wikipedia.org/wiki/Löwenbrauerei_(Trier)"],
      },
    ]
  );
});

test("removes unmatched closing parentheses and sentence punctuation", () => {
  assert.deepEqual(
    parseSourceCitations("https://example.com/article)."),
    [{ text: [], urls: ["https://example.com/article"] }]
  );
});

test("parses the legacy serialized source array into separate citations", () => {
  assert.deepEqual(
    parseSourceCitations(
      JSON.stringify([
        {
          url: "https://example.com/first/",
          title: 'Publisher. "First article."',
        },
        {
          url: "https://archive.example.org/second/",
          title: 'Archive. "Second article."',
        },
      ])
    ),
    [
      {
        text: ['Publisher. "First article."'],
        urls: ["https://example.com/first/"],
      },
      {
        text: ['Archive. "Second article."'],
        urls: ["https://archive.example.org/second/"],
      },
    ]
  );
});

test("falls back to free-form parsing for an invalid structured shape", () => {
  assert.deepEqual(parseSourceCitations('[{"title":"Incomplete"}]'), [
    { text: ['[{"title":"Incomplete"}]'], urls: [] },
  ]);
});

test("preserves unlinked sources and URL-only sources", () => {
  assert.deepEqual(
    parseSourceCitations(
      "Personal communication\n\nPublisher. Article.\n\nhttps://example.com\n\nhttps://archive.example.org"
    ),
    [
      { text: ["Personal communication"], urls: [] },
      {
        text: ["Publisher. Article."],
        urls: ["https://example.com"],
      },
      { text: [], urls: ["https://archive.example.org"] },
    ]
  );
});

test("creates readable labels and normalizes www URLs", () => {
  assert.equal(normalizeSourceUrl("www.example.com/article"), "https://www.example.com/article");
  assert.equal(
    getSourceLinkLabel("https://www.example.com/article"),
    "View source on example.com"
  );
});

test("qualifies disclosed affiliate citations without affecting other references", () => {
  const citations = parseSourceCitations(
    'Book reference.\n\nhttps://amzn.to/example (affiliate link)\n\n' +
    'Independent reference.\nhttps://example.org/article\n\n' +
    'Organization. "A Brewery Sponsors an Event."\nhttps://example.org/sponsorship\n\n' +
    'Book catalogue.\nhttps://www.amazon.de/dp/EXAMPLE'
  );

  assert.equal(citations.length, 4);
  assert.deepEqual(citations[0], {
    text: ["Book reference.", "(affiliate link)"],
    urls: ["https://amzn.to/example"],
  });
  assert.deepEqual(
    citations.flatMap((citation) => citation.urls.map((url) => ({
      url,
      rel: getSourceLinkRel(citation),
    }))),
    [
      { url: "https://amzn.to/example", rel: "noopener noreferrer sponsored" },
      { url: "https://example.org/article", rel: "noopener noreferrer" },
      { url: "https://example.org/sponsorship", rel: "noopener noreferrer" },
      { url: "https://www.amazon.de/dp/EXAMPLE", rel: "noopener noreferrer" },
    ]
  );
});

test("recognizes an affiliate disclosure in a legacy structured citation", () => {
  const [citation] = parseSourceCitations(JSON.stringify([
    { title: "Book reference (Affiliate Link)", url: "https://example.org/book" },
  ]));

  assert.equal(getSourceLinkRel(citation), "noopener noreferrer sponsored");
});

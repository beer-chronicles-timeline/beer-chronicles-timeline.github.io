import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AboutPage from "../src/app/about/page.tsx";
import ImprintPage from "../src/app/imprint/page.tsx";
import SubmitPage from "../src/app/submit/page.tsx";
import TastingsPage from "../src/app/tastings/page.tsx";
import { CONTACT_EMAIL } from "../src/lib/contact.ts";

for (const [page, Page, label, subject, count] of [
  ["About", AboutPage, "just let me know", "Mistake in the beer history timeline", 1],
  ["Imprint", ImprintPage, CONTACT_EMAIL, "", 1],
  ["Submit", SubmitPage, CONTACT_EMAIL, "Beer Chronicles contribution", 1],
  ["Tastings", TastingsPage, "Request a Tasting", "Beer tasting request", 2],
] as const) {
  test(`${page} keeps every contact link usable without the Cloudflare email decoder`, () => {
    const html = renderToStaticMarkup(createElement(Page));
    const href = `mailto:${CONTACT_EMAIL}${subject ? "?subject=" + encodeURIComponent(subject) : ""}`;
    const links = [...html.matchAll(/<!--email_off--><a\b([^>]*)>([^<]*)<\/a><!--\/email_off-->/g)];
    assert.equal(links.length, count);
    for (const [, attributes, text] of links) {
      assert.ok(attributes.includes(`href="${href}"`));
      assert.equal(text, label);
    }
  });
}

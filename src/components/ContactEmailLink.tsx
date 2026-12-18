import { CONTACT_EMAIL } from "@/lib/contact";

// Keep the entire anchor inside Cloudflare's opt-out comments so both the
// address and the mailto URL survive without JavaScript. Only fixed site
// markup belongs here, never content supplied by a visitor.
const links = {
  correction: `<a href="mailto:${CONTACT_EMAIL}?subject=Mistake%20in%20the%20beer%20history%20timeline" class="underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2">just let me know</a>`,
  imprint: `<a href="mailto:${CONTACT_EMAIL}" class="underline hover:text-stone-900">${CONTACT_EMAIL}</a>`,
  tasting: `<a href="mailto:${CONTACT_EMAIL}?subject=Beer%20tasting%20request" class="inline-flex rounded-md bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-500 focus:ring-offset-2">Request a Tasting</a>`,
  contribution: `<a href="mailto:${CONTACT_EMAIL}?subject=Beer%20Chronicles%20contribution" class="underline hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2">${CONTACT_EMAIL}</a>`,
};

export default function ContactEmailLink({ variant }: { variant: keyof typeof links }) {
  return (
    <span
      dangerouslySetInnerHTML={{
        __html: `<!--email_off-->${links[variant]}<!--/email_off-->`,
      }}
    />
  );
}

import type { Metadata } from "next";
import ShortAddress from "@/components/ShortAddress";
import { READING_ROUTE_HREF, READING_ROUTE_TITLE } from "@/lib/readingRoute";

export const metadata: Metadata = {
  title: `${READING_ROUTE_TITLE} | Beer Chronicles`,
  alternates: { canonical: READING_ROUTE_HREF },
  robots: { index: false, follow: true },
};

export default function StartHerePage() {
  return <ShortAddress href={READING_ROUTE_HREF} title={READING_ROUTE_TITLE} />;
}

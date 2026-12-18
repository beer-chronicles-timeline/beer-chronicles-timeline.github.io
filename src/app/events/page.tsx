import type { Metadata } from "next";
import ShortAddress from "@/components/ShortAddress";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function EventsPage() {
  return (
    <>
      {/* Match the homepage exactly. Next's metadata resolver drops the root slash. */}
      <link rel="canonical" href="https://beer-chronicles.org/" />
      <ShortAddress href="/" title="Beer History Timeline" />
    </>
  );
}

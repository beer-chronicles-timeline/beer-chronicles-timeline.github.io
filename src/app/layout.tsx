// app/layout.tsx

import type { Metadata } from "next";
import { getPublicationSnapshot } from "@/lib/publicationSnapshot";
import { getOpenGraphImageMetadata } from "@/lib/siteMetadata";
import { THEME_BOOTSTRAP } from "@/lib/theme";
import { Manrope, Playfair_Display } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://beer-chronicles.org"),
  title: "Beer Chronicles | Interactive Beer History Timeline",
  description:
    "An interactive timeline of beer history from prehistoric brewing to the present day.",
  openGraph: {
    title:
      "Beer Chronicles | Interactive Beer History Timeline",
    description:
      "Explore beer history from prehistoric brewing to the present through a curated interactive timeline and connected storylines.",
    url: "/",
    siteName: "Beer Chronicles",
    type: "website",
    ...getOpenGraphImageMetadata(),
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Beer Chronicles | Interactive Beer History Timeline",
    description:
      "Explore beer history from prehistoric brewing to the present through a curated interactive timeline and connected storylines.",
    images: ["/images/beer-chronicles-social.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const publication = getPublicationSnapshot();
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${manrope.variable} ${playfairDisplay.variable} h-full antialiased`}
    >
      <head>
        <script id="theme-init" dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        <meta name="bc-publication" content={`${publication.commit}:${publication.generatedAt}`} />
        {/* Cloudflare Web Analytics */}
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "9d45a577f721475486595ada4ed25773"}'
        />

        <link
          rel="icon"
          href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%F0%9F%8D%BB%3C/text%3E%3C/svg%3E"
        />
      </head>

      <body className="min-h-full flex flex-col font-sans">
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white shadow-lg transition-transform focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-stone-500 focus:ring-offset-2"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

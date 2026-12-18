import Link from "next/link";
import AliasRedirect from "./EventAliasRedirect";
import MainContentStart from "./MainContentStart";

// Export an HTML page alongside each directory so Pages can serve the
// extensionless address without first redirecting to a trailing slash.
export default function ShortAddress({ href, title }: { href: string; title: string }) {
  return (
    <main className="min-h-screen bg-stone-50 p-4 md:p-10">
      <MainContentStart />
      <div className="mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white p-6">
        <h1 className="font-serif text-2xl font-semibold">{title}</h1>
        <Link href={href} prefetch={false} className="mt-4 inline-block underline focus-visible:outline-2 focus-visible:outline-offset-4">
          Continue to {title}
        </Link>
      </div>
      <AliasRedirect href={href} />
    </main>
  );
}

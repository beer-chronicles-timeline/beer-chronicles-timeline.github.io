import ContactEmailLink from "./ContactEmailLink";

export default function SubmissionEmailAlternative() {
  return (
    <div className="mb-6 rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm leading-relaxed text-stone-700">
      <p>
        You can also email your contribution directly to{" "}
        <ContactEmailLink variant="contribution" />.
      </p>

      <p className="mt-2">
        Include your proposed entry or finding, any relevant entry link or
        challenge question, and supporting sources.
      </p>

      <noscript>
        <p className="mt-2">
          The form needs JavaScript. You can send your entry, correction,
          additional source, or challenge finding by email instead.
        </p>
      </noscript>
    </div>
  );
}

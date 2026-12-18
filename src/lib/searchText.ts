/** Normalize matching text only. Keep the original spelling for display. */
export function normalizeSearchText(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/ß/g, "ss").replace(/ø/g, "o").replace(/ł/g, "l")
    .replace(/æ/g, "ae").replace(/œ/g, "oe")
    // Only collapse complete dotted initials, never decimals or ordinary words.
    .replace(/(?<![\p{L}\p{N}])(?:\p{L}\.)+\p{L}\.?(?![\p{L}\p{N}])/gu,
      (initials) => initials.replaceAll(".", ""))
    .trim();
}

/** Index both Köln → Koln and Köln → Koeln without rewriting ordinary "oe". */
export function searchSpellings(value: string): string[] {
  const composed = value.normalize("NFC");
  const plain = normalizeSearchText(composed);
  if (!/[äöü]/i.test(composed)) return [plain];
  return [plain, normalizeSearchText(composed.replace(/[äöü]/gi, "$&e"))];
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]*>/g, "");
}

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function removeUnicodeArtifacts(text: string): string {
  return text
    .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, "—")
    .replace(/\u2013/g, "–");
}

export function sanitizeText(text: string | null | undefined): string | null {
  if (text === null || text === undefined) return null;
  const clean = normalizeWhitespace(removeUnicodeArtifacts(stripHtml(text)));
  return clean.length === 0 ? null : clean;
}

export function sanitizeRecord<T extends Record<string, unknown>>(
  record: T,
  fields: (keyof T)[]
): T {
  const sanitized = { ...record };
  for (const field of fields) {
    const value = sanitized[field];
    if (typeof value === "string") {
      (sanitized as Record<string, unknown>)[field as string] =
        sanitizeText(value);
    }
  }
  return sanitized;
}

export function sanitizeRecords<T extends Record<string, unknown>>(
  records: T[],
  fields: (keyof T)[]
): T[] {
  return records.map((record) => sanitizeRecord(record, fields));
}

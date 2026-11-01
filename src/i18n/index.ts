/** Languages of the site. Czech is the default and lives at the root, English under /en/. */
export const LANGS = [
  { code: 'cs', locale: 'cs-CZ', og: 'cs_CZ', name: 'Čeština', short: 'CZ' },
  { code: 'en', locale: 'en-GB', og: 'en_GB', name: 'English', short: 'EN' },
] as const;

export type Lang = (typeof LANGS)[number]['code'];
export type Localized = { cs: string; en: string };

export function langInfo(lang: Lang) {
  return LANGS.find((l) => l.code === lang)!;
}

/** The home path of a language. */
export const homeOf = (lang: Lang) => (lang === 'cs' ? '/' : '/en/');

/**
 * The texts of one dictionary file ({ cs: {...}, en: {...} }) for one language.
 * Missing top-level keys fall back to Czech, so a new text shows in Czech until it is translated.
 */
export function pick<T>(data: Record<string, T>, lang: Lang): T {
  return { ...(data.cs as object), ...((data[lang] as object) ?? {}) } as T;
}

/** A { cs, en } field in a data file in one language. */
export function loc(field: Localized | string | undefined, lang: Lang): string {
  if (field == null) return '';
  if (typeof field === 'string') return field;
  return field[lang] ?? field.cs;
}

/** Replaces {name} placeholders. */
export function fill(text: string, values: Record<string, string | number> = {}) {
  return text.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ''));
}

/**
 * Headings mark their accent word with *stars*: "Vyber si své *tempo*." → the starred part is set in italic
 * (and gets the hand-drawn underline in the heading component).
 */
export function parts(text: string): { text: string; em: boolean }[] {
  return text
    .split(/(\*[^*]+\*)/)
    .filter(Boolean)
    .map((p) => (p.startsWith('*') ? { text: p.slice(1, -1), em: true } : { text: p, em: false }));
}

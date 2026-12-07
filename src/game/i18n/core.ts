import { SUPPORTED_LOCALES, type Locale, type Localized, type PluralForms } from "./types";

let activeLocale: Locale = "en";
const listeners = new Set<() => void>();

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "cs" || value === "uk";
}

export function sanitizeLocale(value: unknown): Locale | undefined {
  return isLocale(value) ? value : undefined;
}

export function detectBrowserLocale(languages?: readonly string[]): Locale {
  let candidates: readonly string[] = languages ?? [];
  if (!languages && typeof navigator !== "undefined") {
    if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
      candidates = navigator.languages;
    } else if (typeof navigator.language === "string" && navigator.language.length > 0) {
      candidates = [navigator.language];
    }
  }
  for (const raw of candidates) {
    if (typeof raw !== "string") continue;
    const tag = raw.trim().toLowerCase().split(/[-_]/)[0];
    if (tag === "cs" || tag === "sk") return "cs";
    if (tag === "uk") return "uk";
    if (tag === "en") return "en";
  }
  return "en";
}

export function parseLocaleParam(search?: string): Locale | null {
  const rawSearch =
    search !== undefined ? search : typeof window !== "undefined" ? window.location.search : "";
  if (!rawSearch) return null;
  try {
    const params = new URLSearchParams(rawSearch);
    const val = params.get("lang")?.trim().toLowerCase();
    return isLocale(val) ? val : null;
  } catch {
    return null;
  }
}

export function resolveInitialLocale(
  savedLocale?: Locale,
  search?: string,
  languages?: readonly string[],
): Locale {
  const fromUrl = parseLocaleParam(search);
  if (fromUrl) return fromUrl;
  if (isLocale(savedLocale)) return savedLocale;
  return detectBrowserLocale(languages);
}

export function getLocale(): Locale {
  return activeLocale;
}

export function setLocale(next: Locale): Locale {
  if (!isLocale(next) || next === activeLocale) return activeLocale;
  activeLocale = next;
  for (const listener of listeners) {
    listener();
  }
  return activeLocale;
}

export function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function pick<T extends Readonly<Record<Locale, unknown>>>(
  map: T,
  locale: Locale = activeLocale,
): T[Locale] {
  return (map[locale] ?? map.en) as T[Locale];
}

export function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) => {
    if (Object.prototype.hasOwnProperty.call(params, key)) {
      return String(params[key]);
    }
    return match;
  });
}

export function plural(locale: Locale, count: number, forms: PluralForms): string {
  const abs = Math.abs(Math.trunc(count));
  if (locale === "en") {
    return abs === 1 ? forms.one : forms.many;
  }
  if (locale === "cs") {
    if (abs === 1) return forms.one;
    if (abs >= 2 && abs <= 4) return forms.few ?? forms.many;
    return forms.many;
  }
  // Ukrainian 3-form Slavic plural rule
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return forms.one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return forms.few ?? forms.many;
  }
  return forms.many;
}

export function formatNumber(locale: Locale, value: number): string {
  const rounded = Math.trunc(value);
  const sep = locale === "en" ? "," : "\u00A0";
  const sign = rounded < 0 ? "-" : "";
  const digits = Math.abs(rounded).toString();
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return `${sign}${grouped}`;
}

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  cs: "CS",
  uk: "UK",
};

export const LOCALE_NAMES: Record<Locale, Localized> = {
  en: { en: "English", cs: "Angličtina", uk: "Англійська" },
  cs: { en: "Czech", cs: "Čeština", uk: "Чеська" },
  uk: { en: "Ukrainian", cs: "Ukrajinština", uk: "Українська" },
};

export { SUPPORTED_LOCALES };

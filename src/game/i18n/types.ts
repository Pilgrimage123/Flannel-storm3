export type Locale = "en" | "cs" | "uk";

export const SUPPORTED_LOCALES: readonly Locale[] = ["en", "cs", "uk"];

export type Localized<T = string> = Record<Locale, T>;

export type PluralForms = {
  one: string;
  few?: string;
  many: string;
};

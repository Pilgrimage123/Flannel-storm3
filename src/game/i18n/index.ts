import { useSyncExternalStore } from "react";
import { getLocale, subscribeLocale } from "./core";
import type { Locale } from "./types";

export * from "./types";
export * from "./core";

export function useLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, getLocale, getLocale);
}

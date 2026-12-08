import { describe, expect, it } from "vitest";
import { getMissionDef, MISSIONS } from "../missions";
import * as bosses from "./bosses";
import * as bossesExtended from "./bossesExtended";
import * as catalog from "./catalog";
import {
  detectBrowserLocale,
  formatNumber,
  parseLocaleParam,
  plural,
  resolveInitialLocale,
} from "./core";
import * as demo from "./demo";
import * as gameplay from "./gameplay";
import * as missionsI18n from "./missions";
import * as roster from "./roster";
import { SUPPORTED_LOCALES, type Locale } from "./types";
import * as ui from "./ui";

const BANNED_DIGIT_WHITELIST =
  /(?:[SС]-400s?|K-9|Geran-2|Geraň-2|Герань-2|Article 5|Člán\S* 5|Статт\S* 5|CARS-BOT 3000|MK-9000|MISSION \d+|MISE \d+|МІСІЯ \d+)/gi;

function extractPlaceholders(text: string): string[] {
  return [...text.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]!).sort();
}

function isLocalizedObject(val: unknown): val is Record<Locale, unknown> {
  if (!val || typeof val !== "object" || Array.isArray(val)) return false;
  const keys = Object.keys(val);
  return (
    keys.length === SUPPORTED_LOCALES.length &&
    SUPPORTED_LOCALES.every((loc) => Object.prototype.hasOwnProperty.call(val, loc))
  );
}

function walkDictionaries(node: unknown, path: string, failures: string[]): void {
  if (isLocalizedObject(node)) {
    const enVal = node.en;
    const csVal = node.cs;
    const ukVal = node.uk;

    if (typeof enVal === "string" || typeof csVal === "string" || typeof ukVal === "string") {
      for (const loc of SUPPORTED_LOCALES) {
        const s = node[loc];
        if (typeof s !== "string" || s.trim().length === 0) {
          failures.push(`${path}.${loc}: expected non-empty string`);
        }
      }
      if (typeof enVal === "string" && typeof csVal === "string" && typeof ukVal === "string") {
        const enPh = extractPlaceholders(enVal).join(",");
        const csPh = extractPlaceholders(csVal).join(",");
        const ukPh = extractPlaceholders(ukVal).join(",");
        if (enPh !== csPh || enPh !== ukPh) {
          failures.push(`${path}: placeholder mismatch en=[${enPh}] cs=[${csPh}] uk=[${ukPh}]`);
        }
      }
      return;
    }

    if (Array.isArray(enVal) || Array.isArray(csVal) || Array.isArray(ukVal)) {
      if (!Array.isArray(enVal) || !Array.isArray(csVal) || !Array.isArray(ukVal)) {
        failures.push(`${path}: array type mismatch across locales`);
        return;
      }
      if (enVal.length !== csVal.length || enVal.length !== ukVal.length) {
        failures.push(
          `${path}: array length mismatch en=${enVal.length} cs=${csVal.length} uk=${ukVal.length}`,
        );
      }
      return;
    }

    for (const loc of SUPPORTED_LOCALES) {
      walkDictionaries(node[loc], `${path}.${loc}`, failures);
    }
    return;
  }

  if (Array.isArray(node)) {
    node.forEach((item, idx) => walkDictionaries(item, `${path}[${idx}]`, failures));
    return;
  }

  if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      walkDictionaries(v, `${path}.${k}`, failures);
    }
  }
}

describe("i18n core & localization integrity", () => {
  it("detects Czech/Slovak, Ukrainian, and English fallback from browser languages", () => {
    expect(detectBrowserLocale(["cs-CZ", "en-US"])).toBe("cs");
    expect(detectBrowserLocale(["sk-SK", "en"])).toBe("cs");
    expect(detectBrowserLocale(["uk-UA", "en"])).toBe("uk");
    expect(detectBrowserLocale(["uk"])).toBe("uk");
    expect(detectBrowserLocale(["de-DE", "fr-FR"])).toBe("en");
    expect(detectBrowserLocale([])).toBe("en");
  });

  it("parses ?lang URL parameter strictly", () => {
    expect(parseLocaleParam("?lang=cs")).toBe("cs");
    expect(parseLocaleParam("?autostart=1&lang=uk")).toBe("uk");
    expect(parseLocaleParam("?lang=EN")).toBe("en");
    expect(parseLocaleParam("?lang=de")).toBeNull();
    expect(parseLocaleParam("")).toBeNull();
  });

  it("resolves initial locale with ?lang > saved > browser > en precedence", () => {
    expect(resolveInitialLocale("cs", "?lang=uk", ["en-US"])).toBe("uk");
    expect(resolveInitialLocale("cs", "", ["uk-UA"])).toBe("cs");
    expect(resolveInitialLocale(undefined, "", ["uk-UA"])).toBe("uk");
    expect(resolveInitialLocale(undefined, "", ["sk"])).toBe("cs");
    expect(resolveInitialLocale(undefined, "", ["es-ES"])).toBe("en");
  });

  it("applies Slavic and English pluralization rules accurately", () => {
    const forms = { one: "ONE", few: "FEW", many: "MANY" };
    expect(plural("en", 1, forms)).toBe("ONE");
    expect(plural("en", 2, forms)).toBe("MANY");
    expect(plural("en", 0, forms)).toBe("MANY");

    expect(plural("cs", 1, forms)).toBe("ONE");
    expect(plural("cs", 2, forms)).toBe("FEW");
    expect(plural("cs", 4, forms)).toBe("FEW");
    expect(plural("cs", 0, forms)).toBe("MANY");
    expect(plural("cs", 5, forms)).toBe("MANY");
    expect(plural("cs", 21, forms)).toBe("MANY");

    expect(plural("uk", 1, forms)).toBe("ONE");
    expect(plural("uk", 21, forms)).toBe("ONE");
    expect(plural("uk", 2, forms)).toBe("FEW");
    expect(plural("uk", 24, forms)).toBe("FEW");
    expect(plural("uk", 0, forms)).toBe("MANY");
    expect(plural("uk", 5, forms)).toBe("MANY");
    expect(plural("uk", 11, forms)).toBe("MANY");
    expect(plural("uk", 14, forms)).toBe("MANY");
  });

  it("formats numbers cleanly in all 3 locales", () => {
    for (const loc of SUPPORTED_LOCALES) {
      expect(formatNumber(loc, 12345).length).toBeGreaterThan(0);
    }
  });

  it("has 100% key, non-empty string, array-length, and {placeholder} parity across all dictionaries", () => {
    const failures: string[] = [];
    const bundles: Record<string, unknown> = {
      catalog,
      demo,
      missions: missionsI18n,
      roster,
      bosses,
      bossesExtended,
      gameplay,
      ui,
    };
    for (const [name, mod] of Object.entries(bundles)) {
      walkDictionaries(mod, name, failures);
    }
    expect(failures).toEqual([]);
  });

  it("enforces ADR 0004 (no exact digits in mission briefing copy) in all 3 locales", () => {
    for (const loc of SUPPORTED_LOCALES) {
      for (const base of MISSIONS) {
        const m = getMissionDef(base.id, loc);
        const fields = [
          m.description,
          m.shortObjective,
          m.tacticalTwist,
          m.deployBanner,
          ...m.newlyDeployedUnits,
        ];
        for (const text of fields) {
          const scrubbed = text.replace(BANNED_DIGIT_WHITELIST, "");
          expect(scrubbed, `${loc} M${m.id}: ${text}`).not.toMatch(/\d/);
        }
      }
    }
  });

  it("keeps English M8-M11 mission & boss copy free of leftover Czech strings", () => {
    const czechLeakPattern = /Kateřina|Veliká|Ničitel|Dlouhého|Stolu|Zbývá|Speciální/i;
    for (const id of [8, 9, 10, 11] as const) {
      const m = getMissionDef(id, "en");
      expect(m.title).not.toMatch(czechLeakPattern);
      expect(m.description).not.toMatch(czechLeakPattern);
      expect(m.victoryTitle).not.toMatch(czechLeakPattern);
      expect(m.victoryNote).not.toMatch(czechLeakPattern);
    }
    expect(bossesExtended.CATHERINE_COPY.phaseLabels.phase1.en).not.toMatch(czechLeakPattern);
    expect(bossesExtended.KADYROV_COPY.phaseLabels.phase1.en).not.toMatch(czechLeakPattern);
    expect(bossesExtended.HISTORIAN_COPY.floorLabels[5].en).not.toMatch(czechLeakPattern);
    expect(bossesExtended.VLADIMIR_COPY.phaseLabels[1].en).not.toMatch(czechLeakPattern);
  });
});

import { describe, expect, it } from "vitest";
import { dict, isLocale, locales } from "./i18n";
import { site } from "./site";

describe("i18n", () => {
  it("accepts the supported locales", () => {
    for (const l of locales) expect(isLocale(l)).toBe(true);
  });
  it("rejects unknown values", () => {
    expect(isLocale("fr")).toBe(false);
    expect(isLocale("")).toBe(false);
    expect(isLocale("AR")).toBe(false);
  });
  it("shows the WhatsApp number from site settings in both locales", () => {
    expect(dict.ar.contactWhatsapp).toContain(site.whatsapp);
    expect(dict.en.contactWhatsapp).toContain(site.whatsapp);
  });
  it("keeps the same service IDs in both locales", () => {
    expect(dict.en.serviceOptions.map((o) => o.id)).toEqual(
      dict.ar.serviceOptions.map((o) => o.id),
    );
  });
});

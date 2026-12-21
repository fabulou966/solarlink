import { describe, expect, it } from "vitest";
import { buildWhatsappUrl, isServiceId, serviceLabel } from "./quote-message";
import { site } from "./site";

const input = {
  locale: "ar" as const,
  service: "pump" as const,
  name: "احمد",
  phone: "249111111111",
  city: "أمدرمان",
  message: "أرض 200 متر",
};

describe("quote WhatsApp handoff", () => {
  it("accepts only known service IDs", () => {
    expect(isServiceId("study")).toBe(true);
    expect(isServiceId("branding")).toBe(true);
    expect(isServiceId("unknown")).toBe(false);
  });

  it("puts the selected service and the contact details in the message", () => {
    const url = buildWhatsappUrl(input);
    expect(url).toContain(`https://wa.me/${site.whatsapp}?text=`);
    const text = decodeURIComponent(url!.split("?text=")[1]);
    expect(text).toContain(serviceLabel("pump", "ar"));
    expect(text).toContain(input.name);
    expect(text).toContain(input.phone);
    expect(text).toContain(input.city);
  });

  it("uses English labels for the English locale", () => {
    const url = buildWhatsappUrl({ ...input, locale: "en" as const, service: "remote" as const });
    const text = decodeURIComponent(url!.split("?text=")[1]);
    expect(text).toContain(serviceLabel("remote", "en"));
    expect(serviceLabel("remote", "en")).toBe("Remote technical support");
  });
});

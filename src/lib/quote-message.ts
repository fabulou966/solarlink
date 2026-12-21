import { dict, type Locale } from "./i18n";
import { site, whatsappReady } from "./site";

export const SERVICES = ["study", "pump", "remote", "install", "branding"] as const;

export type ServiceId = (typeof SERVICES)[number];

export type QuoteInput = {
  locale: Locale;
  service: ServiceId;
  name: string;
  phone: string;
  city: string;
  message: string;
};

export function isServiceId(value: string): value is ServiceId {
  return (SERVICES as readonly string[]).includes(value);
}

export function serviceLabel(service: ServiceId, locale: Locale): string {
  return dict[locale].serviceOptions.find((o) => o.id === service)?.label ?? "";
}

export function buildWhatsappUrl(input: QuoteInput): string | undefined {
  if (!whatsappReady()) return undefined;

  const t = dict[input.locale];
  const lines = [
    t.wm,
    `${input.locale === "ar" ? "الخدمة" : "Service"}: ${serviceLabel(input.service, input.locale)}`,
    `${t.wn}: ${input.name}`,
    `${t.wp}: ${input.phone}`,
  ];
  if (input.city) lines.push(`${t.wc}: ${input.city}`);
  if (input.message) lines.push(input.message);

  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`${lines.join("\n")}\n`)}`;
}

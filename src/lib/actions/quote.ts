"use server";

import { headers } from "next/headers";
import { supabasePublic } from "@/lib/supabase/public";
import { supabaseConfigured } from "@/lib/supabase/env";
import { buildWhatsappUrl, isServiceId } from "@/lib/quote-message";
import type { Locale } from "@/lib/i18n";

export type QuoteState = {
  ok: boolean;
  code?: "required" | "long" | "rate" | "generic";
  whatsappUrl?: string;
  viaWhatsapp?: boolean;
};

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);

  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (!times.some((t) => now - t < WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  return (forwarded?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
}

const LIMITS = { name: 100, phone: 30, city: 80, message: 2000 } as const;

export async function submitQuote(
  _prev: QuoteState,
  formData: FormData,
): Promise<QuoteState> {
  if (String(formData.get("company") ?? "").trim().length > 0) {
    return { ok: true };
  }

  const locale: Locale = formData.get("locale") === "en" ? "en" : "ar";
  const serviceValue = String(formData.get("service") ?? "");
  if (!isServiceId(serviceValue)) return { ok: false, code: "required" };

  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!name || !phone) return { ok: false, code: "required" };
  if (
    name.length > LIMITS.name ||
    phone.length > LIMITS.phone ||
    city.length > LIMITS.city ||
    message.length > LIMITS.message
  ) {
    return { ok: false, code: "long" };
  }

  if (isRateLimited(await clientIp())) {
    return { ok: false, code: "rate" };
  }

  const whatsappUrl = buildWhatsappUrl({
    locale,
    service: serviceValue,
    name,
    phone,
    city,
    message,
  });

  let stored = false;
  if (supabaseConfigured()) {
    try {
      const { error } = await supabasePublic().from("quote_requests").insert({
        name,
        phone,
        city: city || null,
        message: message || null,
        locale,
        service: serviceValue,
      });
      if (error) {
        console.error("[quote] insert failed, handing the request to WhatsApp:", error.message);
      } else {
        stored = true;
      }
    } catch (err) {
      console.error(
        "[quote] unexpected error, handing the request to WhatsApp:",
        err instanceof Error ? err.message : err,
      );
    }
  } else {
    console.warn("[quote] Supabase is not configured — the request will be sent via WhatsApp.");
  }

  if (!whatsappUrl) return stored ? { ok: true } : { ok: false, code: "generic" };
  return { ok: true, whatsappUrl, viaWhatsapp: !stored };
}

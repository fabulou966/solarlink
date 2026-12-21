// ─── SolarLink site settings ────────────────────────────────────
// Edit values here; everything else in the site reads from this file.

export const site = {
  name: "SolarLink",

  // ⚠️ WhatsApp number — digits only with country code, no "+", no spaces.
  whatsapp: "249117027936",

  // Public site URL (used for SEO / Open Graph / sitemap).
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://solarlink-one.vercel.app",
};

export function whatsappReady(): boolean {
  return site.whatsapp.trim().length > 0;
}

import { site } from "@/lib/site";
import { dict, type Locale } from "@/lib/i18n";

export default function FloatingWhatsapp({ lang }: { lang: Locale }) {
  if (!site.whatsapp.trim()) return null;
  const label = dict[lang].waChat;
  return (
    <a
      className="wa-float"
      href={`https://wa.me/${site.whatsapp}`}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      title={label}
    >
      WA
    </a>
  );
}

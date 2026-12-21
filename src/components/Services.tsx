"use client";

import { useServiceSelection } from "./ServiceSelection";
import type { ServiceId } from "@/lib/quote-message";
import type { Dict } from "@/lib/i18n";

export default function Services({ t }: { t: Dict }) {
  const { pick } = useServiceSelection();
  const items: { id: ServiceId; title: string; description: string }[] = [
    { id: "install", title: t.s1t, description: t.s1d },
    { id: "remote", title: t.s2t, description: t.s2d },
    { id: "study", title: t.s3t, description: t.s3d },
    { id: "pump", title: t.s4t, description: t.s4d },
    { id: "branding", title: t.s5t, description: t.s5d },
  ];

  const choose = (id: ServiceId) => {
    pick(id);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="services">
      <div className="w">
        <h2>{t.s_t}</h2>
        <p className="sub">{t.s_s}</p>
        <div className="grid">
          {items.map((item) => (
            <button
              className="svc"
              type="button"
              key={item.id}
              onClick={() => choose(item.id)}
              aria-label={`${item.title} — ${t.contactTitle}`}
            >
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

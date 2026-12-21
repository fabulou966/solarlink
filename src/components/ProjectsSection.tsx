"use client";

import { useState } from "react";
import ProjectCard from "./ProjectCard";
import type { Dict, Locale } from "@/lib/i18n";
import type { Project, ProjectCategory } from "@/lib/projects";

const FILTERS = ["all", "systems", "pumping", "design"] as const;

export default function ProjectsSection({
  projects,
  t,
  lang,
}: {
  projects: Project[];
  t: Dict;
  lang: Locale;
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const shown: Project[] =
    filter === "all"
      ? projects
      : projects.filter((p) => (p.category as ProjectCategory | undefined) === filter);

  return (
    <section
      id="projects"
      style={{ background: "color-mix(in srgb, var(--line) 35%, transparent)" }}
    >
      <div className="w">
        <h2>{t.p_t}</h2>
        <p className="sub">{t.p_s}</p>
        <div className="tabs" role="tablist" aria-label={t.filterLabel}>
          {FILTERS.map((key) => (
            <button
              className={filter === key ? "tab active" : "tab"}
              type="button"
              role="tab"
              aria-selected={filter === key}
              key={key}
              onClick={() => setFilter(key)}
            >
              {t.filters[key]}
            </button>
          ))}
        </div>
        <div className="grid">
          {shown.map((p) => (
            <ProjectCard key={p.slug} p={p} t={t} lang={lang} />
          ))}
        </div>
      </div>
    </section>
  );
}

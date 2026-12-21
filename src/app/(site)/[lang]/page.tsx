import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import HowWeWork from "@/components/HowWeWork";
import ProjectsSection from "@/components/ProjectsSection";
import { ServiceSelectionProvider } from "@/components/ServiceSelection";
import About from "@/components/About";
import Faq from "@/components/Faq";
import QuoteForm from "@/components/QuoteForm";
import Footer from "@/components/Footer";
import { dict, isLocale, type Locale } from "@/lib/i18n";
import { getPublishedProjects } from "@/lib/data/projects";

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const L = lang as Locale;
  const t = dict[L];
  const projects = await getPublishedProjects();

  return (
    <ServiceSelectionProvider>
      <Header t={t} lang={L} />
      <Hero t={t} />

      <Services t={t} />

      <HowWeWork t={t} />

      <ProjectsSection projects={projects} t={t} lang={L} />

      <About t={t} />

      <Faq t={t} />

      <section id="contact" className="band">
        <div className="w">
          <h2>{t.contactTitle}</h2>
          <ul className="contact">
            <li>{t.contactWhatsapp}</li>
            <li>{t.contactEmail}</li>
            <li>{t.contactArea}</li>
          </ul>
          <p className="sub">{t.c_s}</p>
          <QuoteForm t={t} lang={L} />
        </div>
      </section>

      <Footer lang={L} />
    </ServiceSelectionProvider>
  );
}

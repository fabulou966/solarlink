// ─── Project model ──────────────────────────────────────────────
// Types shared by the public site and the admin. Content lives in
// Supabase (see supabase/step3.sql); `fallbackProjects` below is only used
// for local development when the Supabase env vars are missing.

import type { Locale } from "./i18n";

export type Localized = Record<Locale, string>;

export type ProjectImage = {
  src: string; // full-size (max 1600px, WebP)
  thumb: string; // gallery grid thumbnail (800px, WebP)
  caption: Localized;
};

export type Spec = { label: Localized; value: Localized };
export type ProjectCategory = "systems" | "pumping" | "design";

export type Project = {
  slug: string;
  title: Localized;
  summary: Localized;
  sizeKw?: number | null;
  description?: Localized; // long text for the project page
  specs?: Spec[];
  images: ProjectImage[];
  cover?: string; // chosen cover, full size
  coverThumb?: string; // chosen cover, grid size
  ogImage?: string; // 1200x630 Open Graph image
  boqUrl?: string | null; // PDF for "Download BOQ" (step 4)
  loads?: Localized; // short loads / system type
  city?: string | null;
  videoUrl?: string | null;
  category?: ProjectCategory;
};

// Dev-only seed, mirrors supabase/step3.sql. Never used in production.
export const fallbackProjects: Project[] = [
  {
    slug: "hybrid-30kw",
    title: {
      ar: "نظام هجين ثلاثي الطور 30 kW",
      en: "30 kW three-phase hybrid system",
    },
    summary: {
      ar: "ألواح 38.94 kWp · بطاريات 40 kWh · نظام 30 kW",
      en: "38.94 kWp PV · 40 kWh battery · 30 kW system",
    },
    sizeKw: 30,
    description: {
      ar: "نظام طاقة شمسية هجين ثلاثي الطور بقدرة 30 kW، يضم 66 لوحًا بقدرة 590 Wp (إجمالي 38.94 kWp) وبطاريات Deye بسعة 40 kWh وإنفرتر Deye، مع تثبيت الألواح على قواعد أرضية.",
      en: "A 30 kW three-phase hybrid solar system with 66 × 590 Wp panels (38.94 kWp total), 40 kWh of Deye batteries and a Deye inverter. The panels are mounted on ground structures.",
    },
    specs: [
      { label: { ar: "حجم النظام", en: "System size" }, value: { ar: "30 kW", en: "30 kW" } },
      { label: { ar: "الألواح الكهروضوئية", en: "PV array" }, value: { ar: "38.94 kWp", en: "38.94 kWp" } },
      { label: { ar: "البطاريات", en: "Battery bank" }, value: { ar: "40 kWh", en: "40 kWh" } },
    ],
    images: [
      {
        src: "/projects/hybrid-30kw/cover.webp",
        thumb: "/projects/hybrid-30kw/cover-thumb.webp",
        caption: { ar: "ألواح مثبتة على قواعد أرضية", en: "Ground-mounted PV array" },
      },
      {
        src: "/projects/hybrid-30kw/inverter.webp",
        thumb: "/projects/hybrid-30kw/inverter-thumb.webp",
        caption: { ar: "إنفرتر Deye مع لوحات الحماية", en: "Deye inverter with protection panels" },
      },
      {
        src: "/projects/hybrid-30kw/battery.webp",
        thumb: "/projects/hybrid-30kw/battery-thumb.webp",
        caption: { ar: "بطاريات Deye مع وحدة التحكم", en: "Deye batteries with control unit" },
      },
      {
        src: "/projects/hybrid-30kw/panels-1.webp",
        thumb: "/projects/hybrid-30kw/panels-1-thumb.webp",
        caption: { ar: "صفوف الألواح عن قرب", en: "Close-up of the panel rows" },
      },
      {
        src: "/projects/hybrid-30kw/inverter-detail.webp",
        thumb: "/projects/hybrid-30kw/inverter-detail-thumb.webp",
        caption: { ar: "شاشة الإنفرتر وأجهزة قياس الجهد", en: "Inverter display and voltage meters" },
      },
      {
        src: "/projects/hybrid-30kw/installation.webp",
        thumb: "/projects/hybrid-30kw/installation-thumb.webp",
        caption: { ar: "البطاريات والإنفرتر معًا", en: "Batteries and inverter together" },
      },
    ],
    cover: "/projects/hybrid-30kw/cover.webp",
    coverThumb: "/projects/hybrid-30kw/cover-thumb.webp",
    ogImage: "/og/hybrid-30kw.jpg",
    boqUrl: null,
    category: "systems",
  },
  {
    slug: "solar-pump-5kw",
    title: { ar: "نظام ضخ شمسي 5 kW", en: "5 kW solar pumping system" },
    summary: { ar: "مضخة 5 حصان · خزان 200 م³", en: "5 HP pump · 200 m³ tank" },
    sizeKw: 5,
    description: {
      ar: "منظومة ضخ وري بالطاقة الشمسية تغذي مضخة غاطسة وخزان تخزين للمزرعة، مع لوحة تحكم وحماية من الجهد.",
      en: "A solar pumping system feeding a submersible pump and a storage tank for a farm, with a control panel and voltage protection.",
    },
    specs: [
      { label: { ar: "حجم النظام", en: "System size" }, value: { ar: "5 kW", en: "5 kW" } },
      { label: { ar: "المضخة", en: "Pump" }, value: { ar: "5 حصان", en: "5 HP" } },
      { label: { ar: "المدينة", en: "City" }, value: { ar: "أمدرمان", en: "Omdurman" } },
    ],
    images: [
      {
        src: "/projects/hybrid-30kw/inverter.webp",
        thumb: "/projects/hybrid-30kw/inverter-thumb.webp",
        caption: { ar: "لوحة تحكم المضخة", en: "Pump control panel" },
      },
    ],
    cover: "/projects/hybrid-30kw/inverter.webp",
    coverThumb: "/projects/hybrid-30kw/inverter-thumb.webp",
    loads: { ar: "ضخ وري زراعي", en: "Farm pumping & irrigation" },
    city: "Omdurman",
    boqUrl: null,
    category: "pumping",
  },
  {
    slug: "home-8kw",
    title: { ar: "منظومة منزلية 8 kW", en: "8 kW home system" },
    summary: { ar: "ألواح 9.6 kWp · بطاريات 10 kWh", en: "9.6 kWp PV · 10 kWh battery" },
    sizeKw: 8,
    description: {
      ar: "منظومة هجينة منزلية على سطح المنزل تغذي الإضاءة والمراوح والتكييف، مع بطاريات للاستخدام ليلًا.",
      en: "A rooftop hybrid system covering lighting, fans and air conditioning, with batteries for evening use.",
    },
    specs: [
      { label: { ar: "حجم النظام", en: "System size" }, value: { ar: "8 kW", en: "8 kW" } },
      { label: { ar: "البطاريات", en: "Battery bank" }, value: { ar: "10 kWh", en: "10 kWh" } },
      { label: { ar: "المدينة", en: "City" }, value: { ar: "الخرطوم", en: "Khartoum" } },
    ],
    images: [
      {
        src: "/projects/hybrid-30kw/battery.webp",
        thumb: "/projects/hybrid-30kw/battery-thumb.webp",
        caption: { ar: "بطاريات المنظومة المنزلية", en: "Home system batteries" },
      },
    ],
    cover: "/projects/hybrid-30kw/battery.webp",
    coverThumb: "/projects/hybrid-30kw/battery-thumb.webp",
    loads: { ar: "منزل: إضاءة وتكييف", en: "Home: lighting & AC" },
    city: "Khartoum",
    boqUrl: null,
    category: "systems",
  },
  {
    slug: "remote-study-50kw",
    title: { ar: "دراسة هندسية عن بُعد 50 kW", en: "Remote engineering study 50 kW" },
    summary: { ar: "تصميم وتحليل أحمال", en: "Design and load analysis" },
    sizeKw: 50,
    description: {
      ar: "دراسة هندسية كاملة أُعدّت عن بُعد لمبنى إداري، شملت تحليل الاستهلاك وتصميم الألواح والإنفرتر وجدول الكميات.",
      en: "A complete remote engineering study for an office building, covering consumption analysis, panel and inverter design, and a bill of quantities.",
    },
    specs: [
      { label: { ar: "حجم النظام", en: "System size" }, value: { ar: "50 kW", en: "50 kW" } },
      { label: { ar: "المدينة", en: "City" }, value: { ar: "بورتسودان", en: "Port Sudan" } },
    ],
    images: [
      {
        src: "/projects/hybrid-30kw/panels-1.webp",
        thumb: "/projects/hybrid-30kw/panels-1-thumb.webp",
        caption: { ar: "توزيع الألواح في التصميم", en: "Panel layout in the design" },
      },
    ],
    cover: "/projects/hybrid-30kw/panels-1.webp",
    coverThumb: "/projects/hybrid-30kw/panels-1-thumb.webp",
    loads: { ar: "مبنى إداري", en: "Office building" },
    city: "Port Sudan",
    boqUrl: null,
    category: "design",
  },
  {
    slug: "remote-support-12kw",
    title: { ar: "دعم فني وصيانة 12 kW", en: "Technical support & maintenance 12 kW" },
    summary: { ar: "ضبط إنفرتر · صيانة بطاريات", en: "Inverter tuning · battery service" },
    sizeKw: 12,
    description: {
      ar: "زيارة صيانة ودعم فني لمنظومة قائمة: فحص الإنفرتر، إعادة ضبط شحن البطاريات، ومعالجة عطل في أحد المسارات.",
      en: "A maintenance and support visit for an existing system: inverter inspection, battery charging adjustment, and a faulty string repair.",
    },
    specs: [
      { label: { ar: "حجم النظام", en: "System size" }, value: { ar: "12 kW", en: "12 kW" } },
      { label: { ar: "المدينة", en: "City" }, value: { ar: "أمدرمان", en: "Omdurman" } },
    ],
    images: [
      {
        src: "/projects/hybrid-30kw/inverter-detail.webp",
        thumb: "/projects/hybrid-30kw/inverter-detail-thumb.webp",
        caption: { ar: "شاشة الإنفرتر أثناء الضبط", en: "Inverter display during tuning" },
      },
    ],
    cover: "/projects/hybrid-30kw/inverter-detail.webp",
    coverThumb: "/projects/hybrid-30kw/inverter-detail-thumb.webp",
    loads: { ar: "إنفرتر وبطاريات", en: "Inverter & batteries" },
    city: "Omdurman",
    boqUrl: null,
    category: "systems",
  },
];

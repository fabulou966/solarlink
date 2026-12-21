-- ────────────────────────────────────────────────────────────────
-- SolarLink — seed curated project images into `projects-media`
-- Run in: Supabase Dashboard → SQL Editor → New query.
-- SAFE TO REVIEW: everything is idempotent and INSERTs with `published = false`,
-- so nothing goes live on the public site.
--
-- What this does NOT do:
--   * does NOT touch legacy `project-photos` paths (e.g. hybrid-30kw/cover.webp)
--   * does NOT update/delete existing rows
--   * does NOT write to production unless YOU execute it manually
-- ────────────────────────────────────────────────────────────────

-- 1. Register the 8 new projects (unpublished → hidden from public site).
--    slug is UNIQUE, so re-running is safe.
INSERT INTO public.projects (
  slug, title_ar, title_en, description_ar, description_en,
  system_kw, pv_kwp, battery_kwh, city, cover_image, published
) VALUES
  ('solar-system-01', 'نظام شمسي 01', 'Solar System 01', NULL, NULL, NULL, NULL, NULL, NULL,
   'projects-media/solar-system-01/systems/2025-08-02/solar-system-01-systems-20250802-100917-001.webp', false),
  ('solar-system-02', 'نظام شمسي 02', 'Solar System 02', NULL, NULL, NULL, NULL, NULL, NULL,
   'projects-media/solar-system-02/systems/2026-03-05/solar-system-02-systems-20260305-123243-001.webp', false),
  ('solar-system-03', 'نظام شمسي 03', 'Solar System 03', NULL, NULL, NULL, NULL, NULL, NULL,
   'projects-media/solar-system-03/systems/2026-08-19/solar-system-03-systems-20260819-105851-001.webp', false),
  ('solar-system-04', 'نظام شمسي 04', 'Solar System 04', NULL, NULL, NULL, NULL, NULL, NULL,
   'projects-media/solar-system-04/systems/2025-09-02/solar-system-04-systems-20250902-161927-001.webp', false),
  ('irrigation-pump-01', 'مضخة ري 01', 'Irrigation Pump 01', NULL, NULL, NULL, NULL, NULL, NULL,
   'projects-media/irrigation-pump-01/pumping-irrigation/2026-03-06/irrigation-pump-01-pumping-irrigation-20260306-100427-001.webp', false),
  ('irrigation-pump-02', 'مضخة ري 02', 'Irrigation Pump 02', NULL, NULL, NULL, NULL, NULL, NULL,
   'projects-media/irrigation-pump-02/pumping-irrigation/2026-05-11/irrigation-pump-02-pumping-irrigation-20260511-110550-001.webp', false),
  ('irrigation-pump-03', 'مضخة ري 03', 'Irrigation Pump 03', NULL, NULL, NULL, NULL, NULL, NULL,
   'projects-media/irrigation-pump-03/pumping-irrigation/2026-08-19/irrigation-pump-03-pumping-irrigation-20260819-075641-001.webp', false),
  ('irrigation-pump-04', 'مضخة ري 04', 'Irrigation Pump 04', NULL, NULL, NULL, NULL, NULL, NULL,
   'projects-media/irrigation-pump-04/pumping-irrigation/2025-11-29/irrigation-pump-04-pumping-irrigation-20251129-122242-001.webp', false)
ON CONFLICT (slug) DO NOTHING;

-- 2. Attach main images to project_images (dedup-safe: skips if identical row exists).
--    Note: project_images has no UNIQUE constraint on (project_id, path), so we
--    use WHERE NOT EXISTS instead of ON CONFLICT.
INSERT INTO public.project_images (project_id, path, caption_ar, caption_en, sort_order)
SELECT p.id,
       'projects-media/solar-system-01/systems/2025-08-02/solar-system-01-systems-20250802-100917-001.webp',
       NULL, NULL, 0
FROM public.projects p
WHERE p.slug = 'solar-system-01'
  AND NOT EXISTS (
    SELECT 1 FROM public.project_images pi
    WHERE pi.project_id = p.id
      AND pi.path = 'projects-media/solar-system-01/systems/2025-08-02/solar-system-01-systems-20250802-100917-001.webp'
  );

INSERT INTO public.project_images (project_id, path, caption_ar, caption_en, sort_order)
SELECT p.id,
       'projects-media/solar-system-02/systems/2026-03-05/solar-system-02-systems-20260305-123243-001.webp',
       NULL, NULL, 0
FROM public.projects p
WHERE p.slug = 'solar-system-02'
  AND NOT EXISTS (
    SELECT 1 FROM public.project_images pi
    WHERE pi.project_id = p.id
      AND pi.path = 'projects-media/solar-system-02/systems/2026-03-05/solar-system-02-systems-20260305-123243-001.webp'
  );

INSERT INTO public.project_images (project_id, path, caption_ar, caption_en, sort_order)
SELECT p.id,
       'projects-media/solar-system-03/systems/2026-08-19/solar-system-03-systems-20260819-105851-001.webp',
       NULL, NULL, 0
FROM public.projects p
WHERE p.slug = 'solar-system-03'
  AND NOT EXISTS (
    SELECT 1 FROM public.project_images pi
    WHERE pi.project_id = p.id
      AND pi.path = 'projects-media/solar-system-03/systems/2026-08-19/solar-system-03-systems-20260819-105851-001.webp'
  );

INSERT INTO public.project_images (project_id, path, caption_ar, caption_en, sort_order)
SELECT p.id,
       'projects-media/solar-system-04/systems/2025-09-02/solar-system-04-systems-20250902-161927-001.webp',
       NULL, NULL, 0
FROM public.projects p
WHERE p.slug = 'solar-system-04'
  AND NOT EXISTS (
    SELECT 1 FROM public.project_images pi
    WHERE pi.project_id = p.id
      AND pi.path = 'projects-media/solar-system-04/systems/2025-09-02/solar-system-04-systems-20250902-161927-001.webp'
  );

INSERT INTO public.project_images (project_id, path, caption_ar, caption_en, sort_order)
SELECT p.id,
       'projects-media/irrigation-pump-01/pumping-irrigation/2026-03-06/irrigation-pump-01-pumping-irrigation-20260306-100427-001.webp',
       NULL, NULL, 0
FROM public.projects p
WHERE p.slug = 'irrigation-pump-01'
  AND NOT EXISTS (
    SELECT 1 FROM public.project_images pi
    WHERE pi.project_id = p.id
      AND pi.path = 'projects-media/irrigation-pump-01/pumping-irrigation/2026-03-06/irrigation-pump-01-pumping-irrigation-20260306-100427-001.webp'
  );

INSERT INTO public.project_images (project_id, path, caption_ar, caption_en, sort_order)
SELECT p.id,
       'projects-media/irrigation-pump-02/pumping-irrigation/2026-05-11/irrigation-pump-02-pumping-irrigation-20260511-110550-001.webp',
       NULL, NULL, 0
FROM public.projects p
WHERE p.slug = 'irrigation-pump-02'
  AND NOT EXISTS (
    SELECT 1 FROM public.project_images pi
    WHERE pi.project_id = p.id
      AND pi.path = 'projects-media/irrigation-pump-02/pumping-irrigation/2026-05-11/irrigation-pump-02-pumping-irrigation-20260511-110550-001.webp'
  );

INSERT INTO public.project_images (project_id, path, caption_ar, caption_en, sort_order)
SELECT p.id,
       'projects-media/irrigation-pump-03/pumping-irrigation/2026-08-19/irrigation-pump-03-pumping-irrigation-20260819-075641-001.webp',
       NULL, NULL, 0
FROM public.projects p
WHERE p.slug = 'irrigation-pump-03'
  AND NOT EXISTS (
    SELECT 1 FROM public.project_images pi
    WHERE pi.project_id = p.id
      AND pi.path = 'projects-media/irrigation-pump-03/pumping-irrigation/2026-08-19/irrigation-pump-03-pumping-irrigation-20260819-075641-001.webp'
  );

INSERT INTO public.project_images (project_id, path, caption_ar, caption_en, sort_order)
SELECT p.id,
       'projects-media/irrigation-pump-04/pumping-irrigation/2025-11-29/irrigation-pump-04-pumping-irrigation-20251129-122242-001.webp',
       NULL, NULL, 0
FROM public.projects p
WHERE p.slug = 'irrigation-pump-04'
  AND NOT EXISTS (
    SELECT 1 FROM public.project_images pi
    WHERE pi.project_id = p.id
      AND pi.path = 'projects-media/irrigation-pump-04/pumping-irrigation/2025-11-29/irrigation-pump-04-pumping-irrigation-20251129-122242-001.webp'
  );

-- 3. (Optional, commented) Wire a video_url when a video is ready.
--    Uncomment and edit the slug/path before executing.
-- UPDATE public.projects
-- SET video_url = 'projects-media/solar-system-01/systems/2025-08-02/solar-system-01-systems-20250802-100917-001.mp4'
-- WHERE slug = 'solar-system-01';

-- 4. Verification: list the newly registered projects and their attached images.
SELECT p.slug,
       p.published,
       p.cover_image,
       p.video_url,
       COUNT(pi.id) AS image_count
FROM public.projects p
LEFT JOIN public.project_images pi ON pi.project_id = p.id
WHERE p.slug IN (
  'solar-system-01', 'solar-system-02', 'solar-system-03', 'solar-system-04',
  'irrigation-pump-01', 'irrigation-pump-02', 'irrigation-pump-03', 'irrigation-pump-04'
)
GROUP BY p.slug, p.published, p.cover_image, p.video_url
ORDER BY p.slug;

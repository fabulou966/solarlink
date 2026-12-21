-- SolarLink — service field, loads/video columns, public media bucket
-- Run once in Supabase SQL Editor. Safe to re-run.

alter table public.quote_requests
  add column if not exists service text;

alter table public.projects
  add column if not exists loads_ar text,
  add column if not exists loads_en text,
  add column if not exists video_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'projects-media',
  'projects-media',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "projects-media public read" on storage.objects;
create policy "projects-media public read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'projects-media');

drop policy if exists "projects-media admin insert" on storage.objects;
create policy "projects-media admin insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'projects-media' and public.is_admin());

drop policy if exists "projects-media admin update" on storage.objects;
create policy "projects-media admin update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'projects-media' and public.is_admin())
  with check (bucket_id = 'projects-media' and public.is_admin());

drop policy if exists "projects-media admin delete" on storage.objects;
create policy "projects-media admin delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'projects-media' and public.is_admin());

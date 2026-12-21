-- Service field, loads/video columns and the public projects-media bucket.
-- Migration version of supabase/step5-service-media.sql (that file is kept
-- untouched). Idempotent: columns use IF NOT EXISTS, the bucket is only
-- inserted when missing, and policies are created only when absent.

alter table public.quote_requests
  add column if not exists service text;

alter table public.projects
  add column if not exists loads_ar text,
  add column if not exists loads_en text,
  add column if not exists video_url text;

-- Public read-only bucket for project photos/videos. `do nothing` on conflict
-- so an existing bucket's settings are never overwritten.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'projects-media',
  'projects-media',
  true,
  52428800,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/avif',
    'video/mp4', 'video/webm', 'video/quicktime'
  ]
)
on conflict (id) do nothing;

-- Create each policy only if it does not already exist (never drop/replace).
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'projects-media public read'
  ) then
    create policy "projects-media public read"
      on storage.objects for select
      to anon, authenticated
      using (bucket_id = 'projects-media');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'projects-media admin insert'
  ) then
    create policy "projects-media admin insert"
      on storage.objects for insert
      to authenticated
      with check (bucket_id = 'projects-media' and public.is_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'projects-media admin update'
  ) then
    create policy "projects-media admin update"
      on storage.objects for update
      to authenticated
      using (bucket_id = 'projects-media' and public.is_admin())
      with check (bucket_id = 'projects-media' and public.is_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'projects-media admin delete'
  ) then
    create policy "projects-media admin delete"
      on storage.objects for delete
      to authenticated
      using (bucket_id = 'projects-media' and public.is_admin());
  end if;
end
$$;

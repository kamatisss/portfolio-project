-- Portfolio content schema, row level security and storage.
-- Public visitors read visible rows with the anon key; only admins can write.

-- Legacy tables from the Express version (content is re-seeded).
drop table if exists public.contact_messages, public.blog_posts, public.testimonials,
  public.certifications, public.experience_responsibilities, public.experiences,
  public.project_skills, public.project_details, public.projects, public.skills,
  public.categories, public.users cascade;

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- Admins are Supabase Auth users listed here. No policies: invisible to the API.
create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Profile (single row)
-- ---------------------------------------------------------------------------
create table public.profile (
  id               smallint primary key default 1 check (id = 1),
  full_name        text not null,
  headline         text not null,
  value_statement  text,
  bio              text,
  degree           text,
  school           text,
  graduation_year  smallint check (graduation_year between 1990 and 2100),
  location         text,
  open_to_remote   boolean not null default true,
  email            text,
  phone            text,
  show_phone       boolean not null default false,
  github_url       text,
  linkedin_url     text,
  resume_url       text,
  photo_url        text,
  photo_alt        text,
  sections         jsonb not null default
    '{"projects":true,"skills":true,"experience":true,"certifications":true,"testimonials":true,"articles":false,"contact":true}',
  seo_title        text,
  seo_description  text,
  og_image_url     text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Public view hides the phone number unless show_phone is on.
create view public.public_profile as
select id, full_name, headline, value_statement, bio, degree, school, graduation_year,
       location, open_to_remote, email,
       case when show_phone then phone end as phone,
       github_url, linkedin_url, resume_url, photo_url, photo_alt, sections,
       seo_title, seo_description, og_image_url, updated_at
from public.profile;
grant select on public.public_profile to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Content tables (all have sort_order, visible, created_at, updated_at)
-- ---------------------------------------------------------------------------
create table public.projects (
  id            bigint generated always as identity primary key,
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null,
  summary       text,
  problem       text,
  role          text,
  stack         text[] not null default '{}',
  outcome       text,
  body          text,
  cover_url     text,
  cover_alt     text,
  live_url      text,
  repo_url      text,
  completed_on  date,
  is_featured   boolean not null default false,
  sort_order    integer not null default 0,
  visible       boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.project_images (
  id          bigint generated always as identity primary key,
  project_id  bigint not null references public.projects (id) on delete cascade,
  url         text not null,
  alt         text not null default '',
  caption     text,
  sort_order  integer not null default 0,
  visible     boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index on public.project_images (project_id);

create table public.skill_categories (
  id          bigint generated always as identity primary key,
  name        text not null,
  sort_order  integer not null default 0,
  visible     boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.skills (
  id           bigint generated always as identity primary key,
  category_id  bigint not null references public.skill_categories (id) on delete cascade,
  name         text not null,
  project_id   bigint references public.projects (id) on delete set null,
  sort_order   integer not null default 0,
  visible      boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.skills (category_id);
create index on public.skills (project_id);

create table public.experiences (
  id                bigint generated always as identity primary key,
  title             text not null,
  organization      text not null,
  organization_url  text,
  employment_type   text,
  location          text,
  start_date        date not null,
  end_date          date,
  is_current        boolean not null default false,
  bullets           text[] not null default '{}',
  stack             text[] not null default '{}',
  sort_order        integer not null default 0,
  visible           boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table public.certifications (
  id              bigint generated always as identity primary key,
  title           text not null,
  issuer          text not null,
  issued_on       date,
  credential_id   text,
  credential_url  text,
  sort_order      integer not null default 0,
  visible         boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table public.testimonials (
  id           bigint generated always as identity primary key,
  quote        text not null,
  author_name  text not null,
  author_role  text,
  author_org   text,
  avatar_url   text,
  avatar_alt   text,
  is_featured  boolean not null default false,
  sort_order   integer not null default 0,
  visible      boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.articles (
  id            bigint generated always as identity primary key,
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null,
  excerpt       text,
  body          text,
  cover_url     text,
  cover_alt     text,
  published_at  timestamptz,
  sort_order    integer not null default 0,
  visible       boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.contact_messages (
  id          bigint generated always as identity primary key,
  name        text not null,
  email       text not null,
  message     text not null,
  ip_hash     text,
  user_agent  text,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index on public.contact_messages (created_at desc);
create index on public.contact_messages (ip_hash, created_at desc);

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['profile','projects','project_images','skill_categories','skills',
                           'experiences','certifications','testimonials','articles'] loop
    execute format('create trigger set_updated_at before update on public.%I
                    for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.profile          enable row level security;
alter table public.projects         enable row level security;
alter table public.project_images   enable row level security;
alter table public.skill_categories enable row level security;
alter table public.skills           enable row level security;
alter table public.experiences      enable row level security;
alter table public.certifications   enable row level security;
alter table public.testimonials     enable row level security;
alter table public.articles         enable row level security;
alter table public.contact_messages enable row level security;

-- Admin: full access everywhere.
do $$
declare t text;
begin
  foreach t in array array['profile','projects','project_images','skill_categories','skills',
                           'experiences','certifications','testimonials','articles','contact_messages'] loop
    execute format('create policy "Admin full access" on public.%I for all to authenticated
                    using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end $$;

-- Public: read only visible rows. (profile is read through public_profile.)
create policy "Public reads visible rows" on public.projects
  for select to anon, authenticated using (visible);
create policy "Public reads visible rows" on public.skill_categories
  for select to anon, authenticated using (visible);
create policy "Public reads visible rows" on public.experiences
  for select to anon, authenticated using (visible);
create policy "Public reads visible rows" on public.certifications
  for select to anon, authenticated using (visible);
create policy "Public reads visible rows" on public.testimonials
  for select to anon, authenticated using (visible);
create policy "Public reads visible rows" on public.articles
  for select to anon, authenticated using (visible);
-- Children are only public when their parent is.
create policy "Public reads visible rows" on public.project_images
  for select to anon, authenticated using (
    visible and exists (select 1 from public.projects p where p.id = project_id and p.visible));
create policy "Public reads visible rows" on public.skills
  for select to anon, authenticated using (
    visible and exists (select 1 from public.skill_categories c where c.id = category_id and c.visible));

-- contact_messages: no public access at all; visitors write only through submit_contact().
revoke all on public.contact_messages from anon;

-- ---------------------------------------------------------------------------
-- Contact form: validated, honeypot, rate limited
-- ---------------------------------------------------------------------------
create or replace function public.submit_contact(
  p_name text, p_email text, p_message text, p_website text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip      text;
  v_hash    text;
begin
  -- Honeypot: bots fill the hidden field. Pretend success, store nothing.
  if coalesce(p_website, '') <> '' then
    return;
  end if;

  p_name    := btrim(coalesce(p_name, ''));
  p_email   := btrim(coalesce(p_email, ''));
  p_message := btrim(coalesce(p_message, ''));
  if length(p_name) not between 1 and 120
     or length(p_email) > 254
     or p_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'
     or length(p_message) not between 1 and 5000 then
    raise exception 'invalid_input' using errcode = '22023';
  end if;

  v_ip   := btrim(split_part(coalesce(v_headers ->> 'x-forwarded-for', ''), ',', 1));
  v_hash := encode(extensions.digest(v_ip || ':portfolio-contact', 'sha256'), 'hex');

  if (select count(*) from public.contact_messages
      where ip_hash = v_hash and created_at > now() - interval '10 minutes') >= 3
     or (select count(*) from public.contact_messages
         where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  insert into public.contact_messages (name, email, message, ip_hash, user_agent)
  values (p_name, p_email, p_message, v_hash, left(v_headers ->> 'user-agent', 300));
end $$;
revoke all on function public.submit_contact(text, text, text, text) from public;
grant execute on function public.submit_contact(text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: public bucket for portfolio images and résumé, admin-only writes
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 10485760,
        array['image/jpeg','image/png','image/webp','image/avif','image/gif','application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admin reads portfolio files"   on storage.objects;
drop policy if exists "Admin uploads portfolio files" on storage.objects;
drop policy if exists "Admin updates portfolio files" on storage.objects;
drop policy if exists "Admin deletes portfolio files" on storage.objects;
create policy "Admin reads portfolio files" on storage.objects
  for select to authenticated using (bucket_id = 'portfolio' and (select public.is_admin()));
create policy "Admin uploads portfolio files" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio' and (select public.is_admin()));
create policy "Admin updates portfolio files" on storage.objects
  for update to authenticated using (bucket_id = 'portfolio' and (select public.is_admin()));
create policy "Admin deletes portfolio files" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio' and (select public.is_admin()));

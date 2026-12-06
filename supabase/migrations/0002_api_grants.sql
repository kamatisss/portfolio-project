-- Newer Supabase projects don't auto-grant API roles on new tables.
-- Grants say which operations a role may attempt; RLS policies decide which rows.

grant usage on schema public to anon, authenticated;

-- Public content: everyone may read (RLS limits anon to visible rows).
grant select on public.projects, public.project_images, public.skill_categories, public.skills,
  public.experiences, public.certifications, public.testimonials, public.articles
  to anon, authenticated;

-- Signed-in users may attempt writes; RLS allows them only for admins.
grant insert, update, delete on public.projects, public.project_images, public.skill_categories,
  public.skills, public.experiences, public.certifications, public.testimonials, public.articles
  to authenticated;
grant select, insert, update on public.profile to authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Explicitly no direct table access for anon on private data.
revoke all on public.profile, public.contact_messages, public.admin_users from anon;

-- برامج المجتمع + بلاغات + إشعار بالإيميل (طُبّق على المشروع)
create extension if not exists pg_net with schema extensions;

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  user_name text not null check (char_length(user_name) between 1 and 60),
  title text not null check (char_length(title) between 3 and 120),
  note text check (note is null or char_length(note) <= 300),
  women boolean not null default false,
  days jsonb not null check (jsonb_typeof(days) = 'array' and jsonb_array_length(days) between 1 and 14),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.program_reports (
  program_id uuid references public.programs(id) on delete cascade,
  user_id uuid default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (program_id, user_id)
);
alter table public.programs enable row level security;
alter table public.program_reports enable row level security;
drop policy if exists "programs read" on public.programs;
drop policy if exists "programs insert" on public.programs;
drop policy if exists "programs delete" on public.programs;
drop policy if exists "programs admin update" on public.programs;
drop policy if exists "preports insert" on public.program_reports;
drop policy if exists "preports admin read" on public.program_reports;
create policy "programs read" on public.programs for select using (hidden = false or public.is_admin() or user_id = auth.uid());
create policy "programs insert" on public.programs for insert to authenticated with check (user_id = auth.uid() and hidden = false);
create policy "programs delete" on public.programs for delete to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "programs admin update" on public.programs for update to authenticated using (public.is_admin());
create policy "preports insert" on public.program_reports for insert to authenticated with check (user_id = auth.uid());
create policy "preports admin read" on public.program_reports for select to authenticated using (public.is_admin());
grant select on public.programs to anon, authenticated;
grant insert, delete, update on public.programs to authenticated;
grant insert, select on public.program_reports to authenticated;

-- إرسال إيميل للمشرف (عبر FormSubmit)، للاستخدام الداخلي فقط
create or replace function public.notify_admin(subj text, fields jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform net.http_post(
    url := 'https://formsubmit.co/ajax/30614949018f4524ac9e378f6e5278bc',
    headers := '{"Content-Type":"application/json","Accept":"application/json","Origin":"https://oman2026-rho.vercel.app","Referer":"https://oman2026-rho.vercel.app/"}'::jsonb,
    body := jsonb_build_object('_subject', subj, '_captcha', 'false', '_template', 'table') || fields);
exception when others then null; end $$;
revoke all on function public.notify_admin(text, jsonb) from public, anon, authenticated;

-- بلاغ على صورة: إخفاء عند 3 بلاغات + إيميل مع كل بلاغ
create or replace function public.auto_hide() returns trigger language plpgsql security definer set search_path = public as $$
declare n int; p public.photos;
begin
  select count(*) into n from public.reports where photo_id = new.photo_id;
  select * into p from public.photos where id = new.photo_id;
  if n >= 3 and not p.hidden then update public.photos set hidden = true where id = new.photo_id; p.hidden := true; end if;
  perform public.notify_admin(
    case when p.hidden then '⚠️ صورة مخفية تلقائيًا وتحتاج مراجعة' else 'بلاغ جديد على صورة' end,
    jsonb_build_object('النوع','صورة','المكان',p.place,'الناشر',p.user_name,'عدد البلاغات',n::text,'الحالة',case when p.hidden then 'مخفية من الموقع' else 'ظاهرة' end,'المراجعة','https://oman2026-rho.vercel.app/admin.html (تبويب المجتمع)'));
  return new;
end $$;

-- بلاغ على برنامج
create or replace function public.auto_hide_program() returns trigger language plpgsql security definer set search_path = public as $$
declare n int; p public.programs;
begin
  select count(*) into n from public.program_reports where program_id = new.program_id;
  select * into p from public.programs where id = new.program_id;
  if n >= 3 and not p.hidden then update public.programs set hidden = true where id = new.program_id; p.hidden := true; end if;
  perform public.notify_admin(
    case when p.hidden then '⚠️ برنامج مخفي تلقائيًا ويحتاج مراجعة' else 'بلاغ جديد على برنامج' end,
    jsonb_build_object('النوع','برنامج رحلة','العنوان',p.title,'الناشر',p.user_name,'عدد البلاغات',n::text,'الحالة',case when p.hidden then 'مخفي من الموقع' else 'ظاهر' end,'المراجعة','https://oman2026-rho.vercel.app/admin.html (تبويب المجتمع)'));
  return new;
end $$;
drop trigger if exists program_reports_auto_hide on public.program_reports;
create trigger program_reports_auto_hide after insert on public.program_reports for each row execute function public.auto_hide_program();

-- فيديو المجتمع (migration: community_videos): أعمدة kind/thumb في photos، وحد 3 مقاطع يوميًا في limit_daily()، وحد حجم الملف 30MB

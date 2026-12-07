-- Boombastis downloader (Instagram, X/Twitter, YouTube): request log for the Edge Function "downloader".
-- Already applied to the project via migration "bb_downloader_log". Safe to run again.
-- Stores NO url and NO raw IP: platform, outcome, country and a salted hash of the IP. Only the Edge Function (service role) can read/write it.
create table if not exists public.bb_dl_log (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  platform   text not null check (platform in ('instagram','twitter','youtube')),
  ok         boolean not null,
  err        text check (length(err) <= 40),
  ip_hash    text not null check (length(ip_hash) between 8 and 64),
  country    text check (country ~ '^[A-Z0-9]{2}$')
);
create index if not exists bb_dl_log_ip_time on public.bb_dl_log (ip_hash, created_at desc);
create index if not exists bb_dl_log_time on public.bb_dl_log (created_at desc);
alter table public.bb_dl_log enable row level security;
revoke all on public.bb_dl_log from anon, authenticated;
create or replace function public.bb_dl_purge() returns void
language sql security definer set search_path = '' as $$
  delete from public.bb_dl_log where created_at < now() - interval '30 days';
$$;
revoke all on function public.bb_dl_purge() from public, anon, authenticated;
grant execute on function public.bb_dl_purge() to service_role;

-- Quick stats (run in the SQL editor):
--   select platform, ok, count(*) from public.bb_dl_log where created_at > now() - interval '7 days' group by 1,2 order by 1,2;

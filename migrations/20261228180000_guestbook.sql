create table public.guestbook (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 slot bigint not null unique default floor(extract(epoch from now())/5)::bigint,
 name text not null default '' check(length(name)<=40),
 message text not null default '' check(length(message)<=400),
 pen int not null default 0 check(pen between 0 and 3),
 tilt int not null default 0 check(tilt between -8 and 8),
 strokes jsonb not null default '[]' check(jsonb_typeof(strokes)='array' and jsonb_array_length(strokes)<=30 and octet_length(strokes::text)<=48000),
 hidden boolean not null default false,
 check(btrim(message)<>'' or jsonb_array_length(strokes)>0),
 check((name||' '||message) !~* '(https?:|www[.]|@|<[[:alpha:]/]|[[:digit:]]{10})')
);
alter table public.guestbook enable row level security;
revoke all on public.guestbook from public,anon,authenticated;
grant select(id,created_at,name,message,pen,tilt,strokes),insert(name,message,pen,tilt,strokes) on public.guestbook to anon;
create policy guestbook_read on public.guestbook for select to anon using(not hidden);
create policy guestbook_post on public.guestbook for insert to anon with check(not hidden and created_at=now());
create table public.guestbook_reports (
 note_id uuid primary key references public.guestbook(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.guestbook_reports enable row level security;
revoke all on public.guestbook_reports from public,anon,authenticated;
grant insert(note_id) on public.guestbook_reports to anon;
create policy report_visible on public.guestbook_reports for insert to anon with check(exists(select 1 from public.guestbook where id=note_id));

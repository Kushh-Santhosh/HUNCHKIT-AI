create table public.profiles(id uuid primary key references auth.users on delete cascade, display_name text, created_at timestamptz default now());
create table public.projects(id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users on delete cascade, title text not null check(length(trim(title))>0), problem text, solution text, audience text, geography text, business_model text, archived boolean not null default false, created_at timestamptz default now());
create index projects_owner on public.projects(owner_id);
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
create policy own_profile on public.profiles for all to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy own_project on public.projects for all to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
grant select,insert,update on public.profiles,public.projects to authenticated;

-- Keep the current application document atomic while the plan tables evolve.
alter table public.projects add column workspace jsonb not null default '{}';
alter table public.surveys add column token_digest text unique, add column active boolean default true, add unique(project_id);
alter table public.survey_responses add column client_key text, add unique(project_id,client_key);
create policy publish_own on public.surveys for insert to authenticated with check(exists(select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid())));
create policy close_own on public.surveys for update to authenticated using(exists(select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid()))) with check(not active);
revoke all on public.surveys, public.survey_responses from anon, authenticated;
grant select,insert on public.surveys to authenticated;
grant update(active) on public.surveys to authenticated;
grant select on public.survey_responses to authenticated;

create function public.answer_survey(link text, answers jsonb default null, consent boolean default false, retry_key text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.surveys%rowtype;
begin
 if length(link) not between 40 and 64 then return null; end if;
 select * into s from public.surveys where token_digest=encode(sha256(convert_to(link,'UTF8')),'hex') and active for update;
 if not found then return null; end if;
 if answers is null then return jsonb_build_object('questions',s.payload->'questions'); end if;
 if consent is not true or retry_key is null or length(retry_key) not between 16 and 64 or jsonb_typeof(answers)<>'array' then return null; end if;
 if jsonb_array_length(answers)<>jsonb_array_length(s.payload->'questions') or exists(select 1 from jsonb_array_elements_text(answers) a where a is null or a not in ('Yes','No','Unsure')) then return null; end if;
 if (select count(*) from public.survey_responses where project_id=s.project_id and created_at>now()-interval '1 minute')>=60 then return '{"limited":true}'; end if;
 insert into public.survey_responses(project_id,payload,client_key) values(s.project_id,jsonb_build_object('answers',answers,'consent_at',now()),retry_key) on conflict do nothing;
 return '{"saved":true}';
end $$;
revoke all on function public.answer_survey(text,jsonb,boolean,text) from public;
grant execute on function public.answer_survey(text,jsonb,boolean,text) to anon,authenticated;

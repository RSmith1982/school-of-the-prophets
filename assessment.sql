-- The School of The Prophets — Placement Assessment records
-- Seven assessments per student, each taken once (one attempt per name, age and assessment), enforced by the school records; results visible to the Bishop on assessment.html.

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_key text not null,
  age integer not null,
  token uuid not null default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  math_score integer, nt_score integer,
  math_grade text, nt_grade text,
  minutes integer,
  report jsonb,
  retake boolean not null default false
);
alter table public.assessments add column if not exists form integer not null default 0;
drop index if exists public.assessments_one_attempt;
drop function if exists public.assessment_start(text, integer);
drop function if exists public.assessment_results();
create unique index if not exists assessments_one_attempt on public.assessments (name_key, age, form) where not retake;
alter table public.assessments enable row level security;

create or replace function public.assessment_start(p_name text, p_age integer, p_form integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k text := lower(regexp_replace(trim(p_name), '\s+', ' ', 'g')); r public.assessments;
begin
  if length(k) < 3 or p_age is null or p_form is null or p_form < 0 or p_form > 6 then return jsonb_build_object('allowed', false); end if;
  if exists (select 1 from public.assessments where name_key = k and age = p_age and form = p_form and not retake) then
    return jsonb_build_object('allowed', false);
  end if;
  insert into public.assessments (name, name_key, age, form) values (trim(p_name), k, p_age, p_form) returning * into r;
  return jsonb_build_object('allowed', true, 'id', r.id, 'token', r.token);
exception when unique_violation then
  return jsonb_build_object('allowed', false);
end $$;

create or replace function public.assessment_finish(p_id uuid, p_token uuid, p_math integer, p_nt integer,
  p_math_grade text, p_nt_grade text, p_minutes integer, p_report jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update public.assessments set finished_at = now(), math_score = p_math, nt_score = p_nt,
    math_grade = p_math_grade, nt_grade = p_nt_grade, minutes = p_minutes, report = p_report
  where id = p_id and token = p_token and finished_at is null;
  return found;
end $$;

create or replace function public.assessment_status(p_id uuid, p_token uuid)
returns text language sql security definer set search_path = public as $$
  select case when retake then 'retake' else 'active' end from public.assessments where id = p_id and token = p_token;
$$;

create or replace function public.assessment_results()
returns table (id uuid, name text, age integer, form integer, started_at timestamptz, finished_at timestamptz,
  math_score integer, nt_score integer, math_grade text, nt_grade text, minutes integer)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query select a.id, a.name, a.age, a.form, a.started_at, a.finished_at, a.math_score, a.nt_score, a.math_grade, a.nt_grade, a.minutes
    from public.assessments a where not a.retake order by a.started_at desc;
end $$;

create or replace function public.assessment_authorize_retake(p_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update public.assessments set retake = true where id = p_id;
  return found;
end $$;

grant execute on function public.assessment_start(text, integer, integer) to anon, authenticated;
grant execute on function public.assessment_finish(uuid, uuid, integer, integer, text, text, integer, jsonb) to anon, authenticated;
grant execute on function public.assessment_status(uuid, uuid) to anon, authenticated;
grant execute on function public.assessment_results() to authenticated;
grant execute on function public.assessment_authorize_retake(uuid) to authenticated;

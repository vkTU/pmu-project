create table if not exists public.ai_usage_daily (
  user_id uuid not null,
  usage_date date not null default current_date,
  request_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, usage_date)
);

alter table public.ai_usage_daily enable row level security;

create or replace function public.increment_ai_usage(
  p_user_id uuid,
  p_limit integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  next_count integer;
begin
  insert into public.ai_usage_daily as usage_row (
    user_id,
    usage_date,
    request_count,
    updated_at
  )
  values (
    p_user_id,
    current_date,
    1,
    now()
  )
  on conflict (user_id, usage_date)
  do update set
    request_count = usage_row.request_count + 1,
    updated_at = now()
  returning request_count into next_count;

  return next_count <= p_limit;
end;
$$;

revoke all on public.ai_usage_daily from anon, authenticated;
revoke all on function public.increment_ai_usage(uuid, integer) from anon, authenticated;

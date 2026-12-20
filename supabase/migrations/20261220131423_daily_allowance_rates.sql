alter table public.settings
 add column rate_food_day numeric(10,2) check (rate_food_day > 0 and rate_food_day < 'Infinity'::numeric),
 add column rate_stay_night numeric(10,2) check (rate_stay_night > 0 and rate_stay_night < 'Infinity'::numeric);
alter table public.claims
 add column allowance_units integer check (allowance_units > 0),
 add column allowance_rate numeric(10,2);
create function public.enforce_allowance_amount() returns trigger
language plpgsql security invoker set search_path='' as $$
declare unit_rate numeric;
begin
  if tg_op='UPDATE' then
    if not (old.status in ('submitted','rejected') and new.status='submitted'
        and old.employee_id=auth.uid() and auth.uid() is not null) then
      new.allowance_units:=old.allowance_units;
      new.allowance_rate:=old.allowance_rate;
      return new;
    end if;
    if old.category=new.category then unit_rate:=old.allowance_rate; end if;
  end if;
  if new.category not in ('Daily Allowance – Food','Daily Allowance – Stay') then
    new.allowance_rate:=null; new.allowance_units:=null;
    return new;
  end if;
  if unit_rate is null then
    select case when new.category='Daily Allowance – Food' then rate_food_day else rate_stay_night end
      into unit_rate from public.settings where id=1;
  end if;
  if unit_rate is null then raise exception 'Ask the admin to set the allowance rate on Team first.'; end if;
  if new.allowance_units is null or new.allowance_units<1 then raise exception 'Enter the number of days or nights.'; end if;
  if new.amount is distinct from unit_rate*new.allowance_units or new.allowance_rate is distinct from unit_rate then
    raise exception 'The allowance rate or amount changed. Reopen the form and check the total.';
  end if;
  new.amount:=unit_rate*new.allowance_units; new.allowance_rate:=unit_rate; new.km:=null;
  return new;
end $$;
revoke execute on function public.enforce_allowance_amount() from public,anon,authenticated;
create trigger validate_allowance before insert or update on public.claims
for each row execute function public.enforce_allowance_amount();

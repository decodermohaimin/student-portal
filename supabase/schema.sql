-- Student Portal (demo) database. Run once in Supabase: SQL Editor > New query > Run.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  student_id text not null unique,
  name text not null default 'New Student',
  email text not null default '',
  phone text not null default '',
  address text not null default '',
  role text not null default 'student' check (role in ('student', 'admin'))
);

create table public.notices (
  id bigint generated always as identity primary key,
  published date not null default current_date,
  category text not null check (category in ('Registration', 'Exam', 'Payment', 'Academic')),
  title text not null,
  body text not null default ''
);

-- semester: 0 = Spring 2023 ... 11 = Fall 2026
create table public.results (
  id bigint generated always as identity primary key,
  student uuid not null references public.profiles (id) on delete cascade,
  semester int not null check (semester between 0 and 11),
  course_code text not null,
  grade text not null check (grade in ('A+','A','A-','B+','B','B-','C+','C','D','F')),
  unique (student, semester, course_code)
);

-- a negative amount is a deduction (waiver)
create table public.fees (
  id bigint generated always as identity primary key,
  student uuid not null references public.profiles (id) on delete cascade,
  semester int not null check (semester between 0 and 11),
  head text not null,
  amount numeric not null
);

create table public.payments (
  id bigint generated always as identity primary key,
  student uuid not null references public.profiles (id) on delete cascade,
  semester int not null check (semester between 0 and 11),
  paid_on date not null default current_date,
  receipt text not null unique,
  amount numeric not null check (amount > 0)
);

-- is the signed-in user an admin?
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

-- every new login gets a student profile
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, student_id, email)
  values (new.id, 'DEMO-' || upper(substr(replace(new.id::text, '-', ''), 1, 8)), coalesce(new.email, ''));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- students may change only their phone and address
create function public.guard_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.id := old.id;
    new.role := old.role;
    new.student_id := old.student_id;
    new.name := old.name;
    new.email := old.email;
  end if;
  return new;
end $$;

create trigger guard_profile before update on public.profiles
for each row execute function public.guard_profile();

-- row level security
alter table public.profiles enable row level security;
alter table public.notices  enable row level security;
alter table public.results  enable row level security;
alter table public.fees     enable row level security;
alter table public.payments enable row level security;

create policy "read own profile or admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy "update own profile or admin" on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

create policy "read notices" on public.notices for select to authenticated using (true);
create policy "admin writes notices" on public.notices for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "read own results" on public.results for select to authenticated
  using (student = auth.uid() or public.is_admin());
create policy "admin writes results" on public.results for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "read own fees" on public.fees for select to authenticated
  using (student = auth.uid() or public.is_admin());
create policy "admin writes fees" on public.fees for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "read own payments" on public.payments for select to authenticated
  using (student = auth.uid() or public.is_admin());
create policy "admin writes payments" on public.payments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.profiles, public.notices, public.results, public.fees, public.payments from anon;
grant select, insert, update, delete on public.profiles, public.notices, public.results, public.fees, public.payments to authenticated;

-- Enable pgvector extension for semantic matching
create extension if not exists vector with schema extensions;

-- Users (extends Supabase auth.users)
create table profiles (
  id uuid references auth.users primary key,
  full_name text,
  university text,
  graduation_year int,
  gpa decimal(3,2),
  major text,
  preferences jsonb,
  created_at timestamptz default now()
);

-- Resumes
create table resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  file_url text,
  parsed_data jsonb,
  embedding vector(1536),
  is_primary boolean default false,
  created_at timestamptz default now()
);

-- Applications
create table applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  company_name text not null,
  role_title text not null,
  location text,
  remote_type text check (remote_type in ('remote', 'hybrid', 'onsite')),
  status text check (status in (
    'bookmarked', 'applied', 'online_assessment', 'phone_screen',
    'interview', 'offer', 'rejected', 'withdrawn'
  )) default 'bookmarked',
  date_applied date,
  deadline date,
  source_url text,
  job_description text,
  match_score int,
  notes text,
  resume_id uuid references resumes(id),
  cover_letter_id uuid,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Contacts (recruiters, interviewers)
create table contacts (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references applications(id) on delete cascade,
  name text,
  role text,
  email text,
  linkedin_url text,
  notes text,
  follow_up_date date
);

-- Interview rounds
create table interview_rounds (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references applications(id) on delete cascade,
  round_type text,
  scheduled_at timestamptz,
  outcome text,
  notes text,
  prep_notes text
);

-- Cover letters
create table cover_letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  application_id uuid references applications(id),
  content text,
  is_ai_generated boolean default false,
  created_at timestamptz default now()
);

-- Job recommendations
create table recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  company_name text,
  role_title text,
  location text,
  remote_type text,
  job_description text,
  source_url text,
  match_score int,
  tier text check (tier in ('reach', 'match', 'safety')),
  deadline date,
  status text check (status in ('unseen', 'saved', 'applied', 'dismissed')) default 'unseen',
  posted_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz default now()
);

-- Row Level Security
alter table profiles enable row level security;
alter table resumes enable row level security;
alter table applications enable row level security;
alter table contacts enable row level security;
alter table interview_rounds enable row level security;
alter table cover_letters enable row level security;
alter table recommendations enable row level security;

create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);

create policy "Users can view own resumes"
  on resumes for select using (auth.uid() = user_id);
create policy "Users can insert own resumes"
  on resumes for insert with check (auth.uid() = user_id);
create policy "Users can update own resumes"
  on resumes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own resumes"
  on resumes for delete using (auth.uid() = user_id);

create policy "Users can view own applications"
  on applications for select using (auth.uid() = user_id);
create policy "Users can insert own applications"
  on applications for insert with check (auth.uid() = user_id);
create policy "Users can update own applications"
  on applications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own applications"
  on applications for delete using (auth.uid() = user_id);

create policy "Users can view own contacts"
  on contacts for select using (
    application_id in (select id from applications where user_id = auth.uid())
  );
create policy "Users can insert own contacts"
  on contacts for insert with check (
    application_id in (select id from applications where user_id = auth.uid())
  );
create policy "Users can update own contacts"
  on contacts for update
  using (application_id in (select id from applications where user_id = auth.uid()))
  with check (application_id in (select id from applications where user_id = auth.uid()));
create policy "Users can delete own contacts"
  on contacts for delete using (
    application_id in (select id from applications where user_id = auth.uid())
  );

create policy "Users can view own interview rounds"
  on interview_rounds for select using (
    application_id in (select id from applications where user_id = auth.uid())
  );
create policy "Users can insert own interview rounds"
  on interview_rounds for insert with check (
    application_id in (select id from applications where user_id = auth.uid())
  );
create policy "Users can update own interview rounds"
  on interview_rounds for update
  using (application_id in (select id from applications where user_id = auth.uid()))
  with check (application_id in (select id from applications where user_id = auth.uid()));
create policy "Users can delete own interview rounds"
  on interview_rounds for delete using (
    application_id in (select id from applications where user_id = auth.uid())
  );

create policy "Users can view own cover letters"
  on cover_letters for select using (auth.uid() = user_id);
create policy "Users can insert own cover letters"
  on cover_letters for insert with check (auth.uid() = user_id);
create policy "Users can update own cover letters"
  on cover_letters for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own cover letters"
  on cover_letters for delete using (auth.uid() = user_id);

create policy "Users can view own recommendations"
  on recommendations for select using (auth.uid() = user_id);
create policy "Users can update own recommendations"
  on recommendations for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Auto-update updated_at on applications
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger applications_updated_at
  before update on applications
  for each row execute procedure public.update_updated_at();

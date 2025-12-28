-- Create table for Cases (Expedientes)
create table cases (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  title text not null,
  client text not null,
  area text,
  status text check (status in ('Activo', 'En Pausa', 'Cerrado')) default 'Activo',
  last_update timestamp with time zone default timezone('utc'::text, now()),
  deadline text,
  user_id uuid references auth.users not null
);

-- Enable Row Level Security
alter table cases enable row level security;

-- Create Policy: Users can only see their own cases
create policy "Users can view their own cases"
  on cases for select
  using ( auth.uid() = user_id );

-- Create Policy: Users can insert their own cases
create policy "Users can insert their own cases"
  on cases for insert
  with check ( auth.uid() = user_id );

-- Create Policy: Users can update their own cases
create policy "Users can update their own cases"
  on cases for update
  using ( auth.uid() = user_id );

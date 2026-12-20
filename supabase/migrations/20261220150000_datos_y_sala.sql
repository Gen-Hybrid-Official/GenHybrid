-- Datos de la webapp en Supabase (antes vivían solo en el navegador) y sala real de cada carrera.
--
-- datos_app      estado completo de cada cuenta (test, perfil, entrenos...). Solo lo ve su dueño.
-- perfiles       lo que se enseña en la sala: alias, ciudad, gen, niveles y modalidad. Lo ve cualquier cuenta.
-- contactos      el Instagram. Solo lo ve su dueño y quien tenga con él una solicitud aceptada.
-- en_carrera     quién marca «Voy», «Me gustaría» o «Tengo dudas» en cada carrera. Lo ve cualquier cuenta.
-- solicitudes    peticiones de contacto entre dos personas de la misma carrera.

create table if not exists public.datos_app (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  datos jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.datos_app enable row level security;
create policy "leer mis datos" on public.datos_app for select to authenticated using (user_id = auth.uid());
create policy "crear mis datos" on public.datos_app for insert to authenticated with check (user_id = auth.uid());
create policy "cambiar mis datos" on public.datos_app for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists public.perfiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  alias text check (char_length(alias) <= 40),
  ciudad text check (char_length(ciudad) <= 60),
  gen text check (gen in ('viento', 'agua', 'tierra', 'fuego')),
  niveles jsonb,
  modalidad text check (modalidad in ('Individual', 'Parejas', 'Relevos')),
  updated_at timestamptz not null default now()
);
alter table public.perfiles enable row level security;
create policy "ver perfiles" on public.perfiles for select to authenticated using (true);
create policy "crear mi perfil" on public.perfiles for insert to authenticated with check (user_id = auth.uid());
create policy "cambiar mi perfil" on public.perfiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists public.en_carrera (
  user_id uuid not null default auth.uid() references public.perfiles (user_id) on delete cascade,
  carrera text not null check (char_length(carrera) <= 80),
  estado text not null check (estado in ('voy', 'gustaria', 'dudas')),
  updated_at timestamptz not null default now(),
  primary key (user_id, carrera)
);
alter table public.en_carrera enable row level security;
create policy "ver quien va" on public.en_carrera for select to authenticated using (true);
create policy "marcar mi carrera" on public.en_carrera for insert to authenticated with check (user_id = auth.uid());
create policy "cambiar mi carrera" on public.en_carrera for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "quitar mi carrera" on public.en_carrera for delete to authenticated using (user_id = auth.uid());

create table if not exists public.solicitudes (
  id uuid primary key default gen_random_uuid(),
  de uuid not null default auth.uid() references public.perfiles (user_id) on delete cascade,
  para uuid not null references public.perfiles (user_id) on delete cascade,
  carrera text not null check (char_length(carrera) <= 80),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'ok', 'no')),
  created_at timestamptz not null default now(),
  unique (de, para, carrera),
  check (de <> para)
);
alter table public.solicitudes enable row level security;
create policy "ver mis solicitudes" on public.solicitudes for select to authenticated using (de = auth.uid() or para = auth.uid());
-- Solo se pide contacto a quien está en la sala de esa carrera, y la solicitud nace pendiente
create policy "pedir contacto" on public.solicitudes for insert to authenticated with check (
  de = auth.uid() and estado = 'pendiente'
  and exists (select 1 from public.en_carrera c where c.user_id = para and c.carrera = solicitudes.carrera)
);
-- Responde (acepta, rechaza o deshace) solo quien la recibe, y solo puede cambiar el estado
create policy "responder" on public.solicitudes for update to authenticated using (para = auth.uid()) with check (para = auth.uid());
revoke update on public.solicitudes from authenticated, anon;
grant update (estado) on public.solicitudes to authenticated;
-- Retira la solicitud quien la mandó
create policy "retirar" on public.solicitudes for delete to authenticated using (de = auth.uid());

create table if not exists public.contactos (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  instagram text check (char_length(instagram) <= 40),
  updated_at timestamptz not null default now()
);
alter table public.contactos enable row level security;
create policy "ver contacto" on public.contactos for select to authenticated using (
  user_id = auth.uid()
  or exists (
    select 1 from public.solicitudes s
    where s.estado = 'ok'
      and ((s.de = auth.uid() and s.para = contactos.user_id) or (s.para = auth.uid() and s.de = contactos.user_id))
  )
);
create policy "crear mi contacto" on public.contactos for insert to authenticated with check (user_id = auth.uid());
create policy "cambiar mi contacto" on public.contactos for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

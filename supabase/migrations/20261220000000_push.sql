-- Avisos (notificaciones push) de la webapp.
-- Cada fila es un móvil u ordenador donde una persona activó los avisos.
-- Cada uno solo ve, crea y borra las suyas; el envío lo hace el servidor con la clave de servicio.
create table if not exists public.push_suscripciones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

alter table public.push_suscripciones enable row level security;

create policy "ver mis avisos" on public.push_suscripciones
  for select to authenticated using (user_id = auth.uid());
create policy "activar mis avisos" on public.push_suscripciones
  for insert to authenticated with check (user_id = auth.uid());
create policy "cambiar mis avisos" on public.push_suscripciones
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "quitar mis avisos" on public.push_suscripciones
  for delete to authenticated using (user_id = auth.uid());

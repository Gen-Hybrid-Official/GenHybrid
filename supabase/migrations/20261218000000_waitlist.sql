-- Lista de espera de la landing de Gen Hybrid.
-- Cualquiera puede apuntarse (insertar), pero nadie puede leer, cambiar ni borrar
-- la lista desde la web: solo desde el panel de Supabase o con la service role.

create table if not exists public.waitlist (
  id         uuid primary key default gen_random_uuid(),
  email      text not null check (char_length(email) between 3 and 320 and email = lower(email)),
  consent    boolean not null check (consent),
  camino     text not null check (camino in ('primera', 'siguiente')),
  origen     text check (char_length(origen) <= 200),
  entorno    text not null default 'production' check (entorno in ('production', 'preview', 'development')),
  created_at timestamptz not null default now(),
  constraint waitlist_email_key unique (email)
);

comment on table public.waitlist is 'Emails de la lista de espera de la landing';
comment on column public.waitlist.camino is 'primera = nunca ha competido; siguiente = ya ha competido';
comment on column public.waitlist.origen is 'utm_source, ref o dominio de referencia; directo si no hay';
comment on column public.waitlist.entorno is 'production, preview o development: para borrar las pruebas';

alter table public.waitlist enable row level security;

-- Solo insertar, nunca leer: así nadie puede descargar la lista con la clave pública.
revoke all on public.waitlist from anon, authenticated;
grant insert (email, consent, camino, origen, entorno) on public.waitlist to anon, authenticated;

drop policy if exists "Cualquiera puede apuntarse" on public.waitlist;
create policy "Cualquiera puede apuntarse"
  on public.waitlist
  for insert
  to anon, authenticated
  with check (consent);

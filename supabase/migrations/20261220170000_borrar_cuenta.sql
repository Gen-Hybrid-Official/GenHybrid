-- Borrar mi cuenta desde la app (Perfil → Borrar cuenta).
-- Solo borra la cuenta de quien la llama (auth.uid()). Al borrar el usuario se borran en cascada
-- sus datos: datos_app, perfiles (y con ellos en_carrera y solicitudes), contactos y push_suscripciones.
create or replace function public.borrar_mi_cuenta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Sin sesión';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.borrar_mi_cuenta() from public, anon;
grant execute on function public.borrar_mi_cuenta() to authenticated;

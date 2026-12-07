create table if not exists public.embudo (
  id bigint generated always as identity primary key,
  correo text not null,
  origen text not null,
  llego_en timestamptz not null,
  registro_en timestamptz not null default now(),
  operacion_en timestamptz
);

alter table public.embudo enable row level security;

grant insert on public.embudo to anon, authenticated;
grant select, update on public.embudo to authenticated;

create policy "Cualquiera registra su llegada"
  on public.embudo for insert to anon, authenticated with check (true);

create policy "Solo administrador lee el embudo"
  on public.embudo for select to authenticated using (es_administrador());

create policy "Cada quien marca su operacion"
  on public.embudo for update to authenticated
  using (correo = auth.jwt() ->> 'email')
  with check (correo = auth.jwt() ->> 'email');
-- DevCollege Academy: banco da Área do Aluno
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode ser executado mais de uma vez.

create table if not exists public.cursos (
  slug text primary key,
  titulo text not null,
  total_modulos int not null check (total_modulos > 0)
);

insert into public.cursos (slug, titulo, total_modulos) values
  ('programacao-web', 'Programação Web', 12),
  ('python', 'Python', 12),
  ('inteligencia-artificial', 'Inteligência Artificial', 9),
  ('programacao-de-aplicativos', 'Programação de Aplicativos', 12)
on conflict (slug) do update set titulo = excluded.titulo, total_modulos = excluded.total_modulos;

create table if not exists public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default 'Aluno',
  criado_em timestamptz not null default now()
);

create table if not exists public.matriculas (
  aluno_id uuid not null references public.perfis (id) on delete cascade,
  curso_slug text not null references public.cursos (slug),
  ativa boolean not null default true,
  iniciada_em date not null default current_date,
  primary key (aluno_id, curso_slug)
);

create table if not exists public.progresso (
  aluno_id uuid not null default auth.uid(),
  curso_slug text not null,
  modulo int not null check (modulo > 0),
  concluido_em timestamptz not null default now(),
  primary key (aluno_id, curso_slug, modulo),
  foreign key (aluno_id, curso_slug) references public.matriculas (aluno_id, curso_slug) on delete cascade
);

create table if not exists public.projetos (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null default auth.uid() references public.perfis (id) on delete cascade,
  titulo text not null check (char_length(titulo) between 1 and 120),
  descricao text not null check (char_length(descricao) between 1 and 2000),
  link text check (link is null or link ~* '^https?://'),
  criado_em timestamptz not null default now()
);
create index if not exists projetos_aluno_idx on public.projetos (aluno_id);

-- Segurança: cada aluno enxerga e altera somente o que é dele
alter table public.cursos enable row level security;
alter table public.perfis enable row level security;
alter table public.matriculas enable row level security;
alter table public.progresso enable row level security;
alter table public.projetos enable row level security;

revoke all on public.cursos, public.perfis, public.matriculas, public.progresso, public.projetos from anon, authenticated;
grant select on public.cursos, public.perfis, public.matriculas to authenticated;
grant select, insert, delete on public.progresso to authenticated;
grant select, insert, update, delete on public.projetos to authenticated;

drop policy if exists "ver cursos" on public.cursos;
create policy "ver cursos" on public.cursos for select to authenticated using (true);

drop policy if exists "ver o proprio perfil" on public.perfis;
create policy "ver o proprio perfil" on public.perfis for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "ver as proprias matriculas" on public.matriculas;
create policy "ver as proprias matriculas" on public.matriculas for select to authenticated
  using (aluno_id = (select auth.uid()));

drop policy if exists "ver o proprio progresso" on public.progresso;
create policy "ver o proprio progresso" on public.progresso for select to authenticated
  using (aluno_id = (select auth.uid()));

drop policy if exists "marcar modulo" on public.progresso;
create policy "marcar modulo" on public.progresso for insert to authenticated
  with check (
    aluno_id = (select auth.uid())
    and exists (
      select 1
      from public.matriculas m
      join public.cursos c on c.slug = m.curso_slug
      where m.aluno_id = progresso.aluno_id
        and m.curso_slug = progresso.curso_slug
        and m.ativa
        and progresso.modulo <= c.total_modulos
    )
  );

drop policy if exists "desmarcar modulo" on public.progresso;
create policy "desmarcar modulo" on public.progresso for delete to authenticated
  using (aluno_id = (select auth.uid()));

drop policy if exists "gerenciar os proprios projetos" on public.projetos;
create policy "gerenciar os proprios projetos" on public.projetos for all to authenticated
  using (aluno_id = (select auth.uid()))
  with check (aluno_id = (select auth.uid()));

-- Funções da escola: ficam em um esquema que o site não acessa
create schema if not exists escola;
revoke all on schema escola from public, anon, authenticated;

create or replace function escola.criar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'nome'), ''), 'Aluno'))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario after insert on auth.users
  for each row execute function escola.criar_perfil();

-- Cria o perfil de quem já tinha conta
insert into public.perfis (id) select id from auth.users on conflict (id) do nothing;

create or replace function escola.matricular(p_email text, p_nome text, p_curso text) returns text
language plpgsql set search_path = '' as $$
declare v_id uuid;
begin
  select id into v_id from auth.users where lower(email) = lower(trim(p_email));
  if v_id is null then
    raise exception 'Nenhum usuário com o e-mail %. Crie a conta em Authentication > Users.', p_email;
  end if;
  if not exists (select 1 from public.cursos where slug = p_curso) then
    raise exception 'Curso % não existe. Use: programacao-web, python, inteligencia-artificial ou programacao-de-aplicativos.', p_curso;
  end if;
  insert into public.perfis (id, nome) values (v_id, p_nome)
    on conflict (id) do update set nome = excluded.nome;
  insert into public.matriculas (aluno_id, curso_slug) values (v_id, p_curso)
    on conflict (aluno_id, curso_slug) do update set ativa = true;
  return 'Matrícula registrada: ' || p_nome || ' em ' || p_curso;
end $$;
revoke all on all functions in schema escola from public, anon, authenticated;

-- Para matricular um aluno, rode em outra consulta:
-- select escola.matricular('email@exemplo.com', 'Nome do Aluno', 'python');

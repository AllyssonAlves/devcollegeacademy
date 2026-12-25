-- DevCollege Academy: painel do professor, turmas e gravações
-- Rode depois de 02-progresso-por-aula.sql. Só acrescenta; pode ser executado mais de uma vez.

-- Quem é professor. O site só lê esta tabela: para incluir alguém, use escola.tornar_professor.
create table if not exists public.professores (
  id uuid primary key references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now()
);

create table if not exists public.turmas (
  id uuid primary key default gen_random_uuid(),
  curso_slug text not null references public.cursos (slug),
  nome text not null check (char_length(trim(nome)) between 1 and 80),
  horario text check (char_length(horario) <= 120),
  link_aula text check (link_aula ~* '^https://meet\.google\.com/'),
  link_classroom text check (link_classroom ~* '^https://classroom\.google\.com/'),
  ativa boolean not null default true,
  criada_em timestamptz not null default now(),
  unique (id, curso_slug)
);

alter table public.perfis add column if not exists email text;

-- A turma precisa ser do mesmo curso da matrícula
alter table public.matriculas add column if not exists turma_id uuid;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'matriculas_turma_fk') then
    alter table public.matriculas add constraint matriculas_turma_fk
      foreign key (turma_id, curso_slug) references public.turmas (id, curso_slug);
  end if;
end $$;
create index if not exists matriculas_turma_idx on public.matriculas (turma_id);

create table if not exists public.gravacoes (
  id uuid primary key default gen_random_uuid(),
  turma_id uuid not null references public.turmas (id) on delete cascade,
  modulo int not null check (modulo > 0),
  aula int not null check (aula between 1 and 5),
  link text not null check (link ~* '^https://((www\.|m\.)?youtube\.com|youtu\.be|drive\.google\.com)/'),
  gravada_em date not null default current_date
);
create index if not exists gravacoes_turma_idx on public.gravacoes (turma_id);

alter table public.professores enable row level security;
alter table public.turmas enable row level security;
alter table public.gravacoes enable row level security;

revoke all on public.professores, public.turmas, public.gravacoes from anon, authenticated;
grant select on public.professores to authenticated;
grant select, insert, update on public.turmas to authenticated;
grant select, insert, delete on public.gravacoes to authenticated;
grant update (nome) on public.perfis to authenticated;
grant insert (aluno_id, curso_slug, turma_id), update (ativa, turma_id) on public.matriculas to authenticated;

-- Diz se quem está conectado é professor
create or replace function public.eh_professor() returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.professores where id = (select auth.uid()))
$$;
revoke all on function public.eh_professor() from public, anon;
grant execute on function public.eh_professor() to authenticated;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'turmas') then
    create policy "ver se e professor" on public.professores for select to authenticated
      using (id = (select auth.uid()));

    -- Aluno: vê a turma e as gravações enquanto a matrícula estiver ativa
    create policy "aluno ve a propria turma" on public.turmas for select to authenticated
      using (exists (select 1 from public.matriculas m
        where m.turma_id = turmas.id and m.aluno_id = (select auth.uid()) and m.ativa));
    create policy "aluno ve as gravacoes da turma" on public.gravacoes for select to authenticated
      using (exists (select 1 from public.matriculas m
        where m.turma_id = gravacoes.turma_id and m.aluno_id = (select auth.uid()) and m.ativa));

    -- Professor
    create policy "professor gerencia turmas" on public.turmas for all to authenticated
      using ((select public.eh_professor())) with check ((select public.eh_professor()));
    create policy "professor gerencia gravacoes" on public.gravacoes for all to authenticated
      using ((select public.eh_professor()))
      with check ((select public.eh_professor()) and exists (
        select 1 from public.turmas t join public.cursos c on c.slug = t.curso_slug
        where t.id = gravacoes.turma_id and gravacoes.modulo <= c.total_modulos));
    create policy "professor ve perfis" on public.perfis for select to authenticated
      using ((select public.eh_professor()));
    create policy "professor corrige nomes" on public.perfis for update to authenticated
      using ((select public.eh_professor())) with check ((select public.eh_professor()));
    create policy "professor ve matriculas" on public.matriculas for select to authenticated
      using ((select public.eh_professor()));
    create policy "professor matricula" on public.matriculas for insert to authenticated
      with check ((select public.eh_professor()));
    create policy "professor altera matriculas" on public.matriculas for update to authenticated
      using ((select public.eh_professor())) with check ((select public.eh_professor()));
    create policy "professor ve aulas" on public.aulas_concluidas for select to authenticated
      using ((select public.eh_professor()));
    create policy "professor marca aulas" on public.aulas_concluidas for insert to authenticated
      with check ((select public.eh_professor()) and exists (
        select 1 from public.cursos c
        where c.slug = aulas_concluidas.curso_slug and aulas_concluidas.modulo <= c.total_modulos));
    create policy "professor desmarca aulas" on public.aulas_concluidas for delete to authenticated
      using ((select public.eh_professor()));
    create policy "professor ve projetos" on public.projetos for select to authenticated
      using ((select public.eh_professor()));
  end if;
end $$;

-- Registra a aula dada: guarda a gravação (se houver) e marca a aula para quem participou.
-- Roda com as permissões de quem chama, então só funciona para professor.
create or replace function public.registrar_aula(
  p_turma uuid, p_modulo int, p_aula int, p_data date, p_link text, p_alunos uuid[]
) returns void language plpgsql set search_path = '' as $$
begin
  if not public.eh_professor() then
    raise exception 'Somente professores podem registrar aulas.' using errcode = '42501';
  end if;
  if p_link is not null then
    insert into public.gravacoes (turma_id, modulo, aula, link, gravada_em)
    values (p_turma, p_modulo, p_aula, p_link, p_data);
  end if;
  insert into public.aulas_concluidas (aluno_id, curso_slug, modulo, aula, concluida_em)
  select m.aluno_id, m.curso_slug, p_modulo, p_aula, (p_data + time '12:00') at time zone 'America/Fortaleza'
  from public.matriculas m
  where m.turma_id = p_turma and m.ativa and m.aluno_id = any (p_alunos)
  on conflict do nothing;
end $$;
revoke all on function public.registrar_aula(uuid, int, int, date, text, uuid[]) from public, anon;
grant execute on function public.registrar_aula(uuid, int, int, date, text, uuid[]) to authenticated;

-- Guarda o e-mail no perfil, para o professor reconhecer cada conta
create or replace function escola.criar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome, email)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'nome'), ''), 'Aluno'), new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'ao_mudar_email') then
    create trigger ao_mudar_email after update of email on auth.users
      for each row execute function escola.criar_perfil();
  end if;
end $$;

update public.perfis p set email = u.email
from auth.users u where u.id = p.id and p.email is distinct from u.email;

create or replace function escola.tornar_professor(p_email text) returns text
language plpgsql set search_path = '' as $$
declare v_id uuid;
begin
  select id into v_id from auth.users where lower(email) = lower(trim(p_email));
  if v_id is null then
    raise exception 'Nenhum usuário com o e-mail %.', p_email;
  end if;
  insert into public.professores (id) values (v_id) on conflict do nothing;
  return 'Acesso de professor liberado: ' || p_email;
end $$;
revoke all on all functions in schema escola from public, anon, authenticated;

-- Para liberar um professor, rode em outra consulta:
-- select escola.tornar_professor('email@exemplo.com');

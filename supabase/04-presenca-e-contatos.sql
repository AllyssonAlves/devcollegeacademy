-- DevCollege Academy: lista de presença e contato do responsável
-- Rode depois de 03-painel-do-professor.sql. Só acrescenta; pode ser executado mais de uma vez.

alter table public.perfis add column if not exists responsavel text check (char_length(responsavel) <= 80);
alter table public.perfis add column if not exists telefone text check (telefone ~ '^[0-9]{10,15}$');
grant update (nome, responsavel, telefone) on public.perfis to authenticated;

-- A função conta-aluno consulta quem é professor antes de trocar uma senha
grant select on public.professores to service_role;

create table if not exists public.aulas_dadas (
  id uuid primary key default gen_random_uuid(),
  turma_id uuid not null references public.turmas (id) on delete cascade,
  modulo int not null check (modulo > 0),
  aula int not null check (aula between 1 and 5),
  dada_em date not null default current_date,
  unique (turma_id, modulo, aula, dada_em)
);

create table if not exists public.presencas (
  aula_dada_id uuid not null references public.aulas_dadas (id) on delete cascade,
  aluno_id uuid not null references public.perfis (id) on delete cascade,
  presente boolean not null,
  primary key (aula_dada_id, aluno_id)
);
create index if not exists presencas_aluno_idx on public.presencas (aluno_id);

alter table public.gravacoes add column if not exists aula_dada_id uuid references public.aulas_dadas (id) on delete cascade;
create index if not exists gravacoes_aula_idx on public.gravacoes (aula_dada_id);

alter table public.aulas_dadas enable row level security;
alter table public.presencas enable row level security;
revoke all on public.aulas_dadas, public.presencas from anon, authenticated;
grant select, insert, update, delete on public.aulas_dadas, public.presencas to authenticated;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'aulas_dadas') then
    create policy "professor gerencia aulas dadas" on public.aulas_dadas for all to authenticated
      using ((select public.eh_professor()))
      with check ((select public.eh_professor()) and exists (
        select 1 from public.turmas t join public.cursos c on c.slug = t.curso_slug
        where t.id = aulas_dadas.turma_id and aulas_dadas.modulo <= c.total_modulos));
    create policy "professor gerencia presencas" on public.presencas for all to authenticated
      using ((select public.eh_professor())) with check ((select public.eh_professor()));
  end if;
end $$;

-- Gravações registradas antes desta mudança: cria a aula dada, sem lista de presença
insert into public.aulas_dadas (turma_id, modulo, aula, dada_em)
select distinct turma_id, modulo, aula, gravada_em from public.gravacoes where aula_dada_id is null
on conflict do nothing;
update public.gravacoes g set aula_dada_id = d.id
from public.aulas_dadas d
where g.aula_dada_id is null and d.turma_id = g.turma_id and d.modulo = g.modulo and d.aula = g.aula and d.dada_em = g.gravada_em;

-- Horário usado ao concluir uma aula pela lista de presença. Serve para desfazer só o que a lista marcou.
create or replace function public.horario_da_aula(p_data date) returns timestamptz
language sql immutable set search_path = '' as $$
  select (p_data + time '12:00') at time zone 'America/Fortaleza'
$$;

-- As funções abaixo rodam com as permissões de quem chama, então só funcionam para professor.

-- Registra a aula, a presença de toda a turma, a gravação (se houver) e o progresso de quem participou
create or replace function public.registrar_aula(
  p_turma uuid, p_modulo int, p_aula int, p_data date, p_link text, p_alunos uuid[]
) returns void language plpgsql set search_path = '' as $$
declare v_aula uuid;
begin
  if not public.eh_professor() then
    raise exception 'Somente professores podem registrar aulas.' using errcode = '42501';
  end if;
  insert into public.aulas_dadas (turma_id, modulo, aula, dada_em)
  values (p_turma, p_modulo, p_aula, p_data) returning id into v_aula;
  insert into public.presencas (aula_dada_id, aluno_id, presente)
  select v_aula, m.aluno_id, m.aluno_id = any (p_alunos)
  from public.matriculas m where m.turma_id = p_turma and m.ativa;
  if p_link is not null then
    insert into public.gravacoes (turma_id, modulo, aula, link, gravada_em, aula_dada_id)
    values (p_turma, p_modulo, p_aula, p_link, p_data, v_aula);
  end if;
  insert into public.aulas_concluidas (aluno_id, curso_slug, modulo, aula, concluida_em)
  select m.aluno_id, m.curso_slug, p_modulo, p_aula, public.horario_da_aula(p_data)
  from public.matriculas m
  where m.turma_id = p_turma and m.ativa and m.aluno_id = any (p_alunos)
  on conflict do nothing;
end $$;

-- Corrige a presença de um aluno e ajusta o progresso dele
create or replace function public.marcar_presenca(p_aula_dada uuid, p_aluno uuid, p_presente boolean)
returns void language plpgsql set search_path = '' as $$
declare v record;
begin
  select d.modulo, d.aula, d.dada_em, t.curso_slug into v
  from public.aulas_dadas d join public.turmas t on t.id = d.turma_id where d.id = p_aula_dada;
  if not public.eh_professor() or v is null then
    raise exception 'Aula não encontrada.' using errcode = '42501';
  end if;
  insert into public.presencas (aula_dada_id, aluno_id, presente) values (p_aula_dada, p_aluno, p_presente)
  on conflict (aula_dada_id, aluno_id) do update set presente = excluded.presente;
  if p_presente then
    insert into public.aulas_concluidas (aluno_id, curso_slug, modulo, aula, concluida_em)
    values (p_aluno, v.curso_slug, v.modulo, v.aula, public.horario_da_aula(v.dada_em))
    on conflict do nothing;
  else
    delete from public.aulas_concluidas
    where aluno_id = p_aluno and curso_slug = v.curso_slug and modulo = v.modulo and aula = v.aula
      and concluida_em = public.horario_da_aula(v.dada_em);
  end if;
end $$;

-- Apaga um registro feito por engano, com presença, gravação e o progresso que ele gerou
create or replace function public.excluir_aula(p_aula_dada uuid)
returns void language plpgsql set search_path = '' as $$
begin
  if not public.eh_professor() then
    raise exception 'Somente professores podem excluir aulas.' using errcode = '42501';
  end if;
  delete from public.aulas_concluidas c
  using public.aulas_dadas d, public.turmas t, public.presencas p
  where d.id = p_aula_dada and t.id = d.turma_id and p.aula_dada_id = d.id and p.presente
    and c.aluno_id = p.aluno_id and c.curso_slug = t.curso_slug and c.modulo = d.modulo and c.aula = d.aula
    and c.concluida_em = public.horario_da_aula(d.dada_em);
  delete from public.aulas_dadas where id = p_aula_dada;
end $$;

revoke all on function public.horario_da_aula(date), public.registrar_aula(uuid, int, int, date, text, uuid[]),
  public.marcar_presenca(uuid, uuid, boolean), public.excluir_aula(uuid) from public, anon;
grant execute on function public.horario_da_aula(date), public.registrar_aula(uuid, int, int, date, text, uuid[]),
  public.marcar_presenca(uuid, uuid, boolean), public.excluir_aula(uuid) to authenticated;

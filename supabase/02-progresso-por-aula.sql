-- DevCollege Academy: progresso por aula
-- Rode depois de area-do-aluno.sql. Só acrescenta; pode ser executado mais de uma vez.

create table if not exists public.aulas_concluidas (
  aluno_id uuid not null default auth.uid(),
  curso_slug text not null,
  modulo int not null check (modulo > 0),
  aula int not null check (aula between 1 and 5),
  concluida_em timestamptz not null default now(),
  primary key (aluno_id, curso_slug, modulo, aula),
  foreign key (aluno_id, curso_slug) references public.matriculas (aluno_id, curso_slug) on delete cascade
);

alter table public.aulas_concluidas enable row level security;
revoke all on public.aulas_concluidas from anon, authenticated;
grant select, insert, delete on public.aulas_concluidas to authenticated;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'aulas_concluidas') then
    create policy "ver as proprias aulas" on public.aulas_concluidas for select to authenticated
      using (aluno_id = (select auth.uid()));

    create policy "marcar aula" on public.aulas_concluidas for insert to authenticated
      with check (
        aluno_id = (select auth.uid())
        and exists (
          select 1
          from public.matriculas m
          join public.cursos c on c.slug = m.curso_slug
          where m.aluno_id = aulas_concluidas.aluno_id
            and m.curso_slug = aulas_concluidas.curso_slug
            and m.ativa
            and aulas_concluidas.modulo <= c.total_modulos
        )
      );

    create policy "desmarcar aula" on public.aulas_concluidas for delete to authenticated
      using (aluno_id = (select auth.uid()));
  end if;
end $$;

-- Aproveita os módulos que já estavam marcados
insert into public.aulas_concluidas (aluno_id, curso_slug, modulo, aula, concluida_em)
select p.aluno_id, p.curso_slug, p.modulo, a.aula, p.concluido_em
from public.progresso p
cross join generate_series(1, 5) as a (aula)
on conflict do nothing;

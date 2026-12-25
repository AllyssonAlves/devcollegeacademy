import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { findCourse } from '../../data/courses';
import { LESSONS } from '../../data/lessons';
import { waLink } from '../../data/site';
import { doneMap } from '../../lib/progress';
import StudentProgress from './StudentProgress';
import StudentPortfolio from './StudentPortfolio';

const StudentDashboard = ({ userId }) => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setFailed(false);
    const [perfil, matriculas, aulas, projetos, turmas, gravacoes, professor] = await Promise.all([
      supabase.from('perfis').select('nome').eq('id', userId).maybeSingle(),
      supabase.from('matriculas').select('curso_slug, ativa, iniciada_em, turma_id').eq('aluno_id', userId).order('ativa', { ascending: false }).order('iniciada_em'),
      supabase.from('aulas_concluidas').select('curso_slug, modulo, aula, concluida_em').eq('aluno_id', userId),
      supabase.from('projetos').select('id, titulo, descricao, link').eq('aluno_id', userId).order('criado_em', { ascending: false }),
      supabase.from('turmas').select('id, nome, horario, link_aula, link_classroom'),
      supabase.from('gravacoes').select('id, turma_id, modulo, aula, link, gravada_em').order('gravada_em').order('modulo').order('aula'),
      supabase.from('professores').select('id').eq('id', userId)
    ]);
    if ([perfil, matriculas, aulas, projetos, turmas, gravacoes, professor].some((r) => r.error)) { setFailed(true); return; }
    setData({ nome: perfil.data?.nome || 'Aluno', matriculas: matriculas.data, aulas: aulas.data, projetos: projetos.data, turmas: turmas.data, gravacoes: gravacoes.data, professor: professor.data.length > 0 });
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  // Executa uma alteração no banco e recarrega os dados
  const run = async (query) => {
    setBusy(true); setError('');
    const { error: err } = await query;
    if (err) setError('Não foi possível salvar. Verifique a internet e tente de novo.');
    else await load();
    setBusy(false);
    return !err;
  };

  // Marca na hora e desfaz se o banco recusar
  const toggle = async (curso_slug, modulo, aula, checked) => {
    const key = { curso_slug, modulo, aula };
    const same = (x) => x.curso_slug === curso_slug && x.modulo === modulo && x.aula === aula;
    const previous = data.aulas.find(same);
    const apply = (add) => setData((d) => ({ ...d, aulas: [...d.aulas.filter((x) => !same(x)), ...(add ? [add] : [])] }));

    setError('');
    apply(checked ? { ...key, concluida_em: new Date().toISOString() } : null);
    const table = supabase.from('aulas_concluidas');
    const { error: err } = await (checked
      ? table.insert({ ...key, aluno_id: userId })
      : table.delete().match({ ...key, aluno_id: userId }));
    if (err && err.code !== '23505') { // 23505: a aula já estava marcada
      apply(previous || null);
      setError('Não foi possível salvar a aula. Verifique a internet e tente de novo.');
    }
  };
  const saveProject = (id, values) => run(id
    ? supabase.from('projetos').update(values).eq('id', id)
    : supabase.from('projetos').insert({ ...values, aluno_id: userId }));
  const deleteProject = (id) => run(supabase.from('projetos').delete().eq('id', id));

  if (failed) {
    return (
      <div role="alert">
        <p>Não foi possível carregar seus dados.</p>
        <button type="button" className="btn btn-primary" onClick={load}>Tentar de novo</button>
      </div>
    );
  }
  if (!data) return <p role="status">Carregando seus cursos…</p>;

  const enrolled = data.matriculas.map((m) => ({ ...m, course: findCourse(m.curso_slug) })).filter((m) => m.course && LESSONS[m.curso_slug]);

  return (
    <>
      <div className="student-logged-info">
        <span>Olá, {data.nome}!</span>
        <button type="button" className="btn btn-secondary" onClick={() => supabase.auth.signOut({ scope: 'local' })}>Sair</button>
      </div>
      {data.professor && <p><Link className="sp-link" to="/professor">Abrir o painel do professor</Link></p>}
      <div role="alert" className="login-error">{error}</div>
      <section className="student-section">
        <h2>{enrolled.length > 1 ? 'Meus cursos' : 'Meu curso'}</h2>
        {enrolled.length === 0 && (
          <p>Você ainda não está matriculado em um curso. <a className="sp-link" href={waLink('Olá! Entrei na Área do Aluno, mas meu curso não aparece.')} target="_blank" rel="noopener noreferrer">Falar com a escola</a></p>
        )}
        <div className="sp-courses">
          {enrolled.map((m) => (
            <StudentProgress
              key={m.curso_slug}
              course={m.course}
              enrollment={m}
              group={data.turmas.find((t) => t.id === m.turma_id)}
              recordings={data.gravacoes.filter((g) => g.turma_id === m.turma_id)}
              done={doneMap(data.aulas, null, m.curso_slug)}
              onToggle={toggle}
            />
          ))}
        </div>
      </section>
      <section className="student-section">
        <h2>Meus projetos</h2>
        <StudentPortfolio projects={data.projetos} busy={busy} onSave={saveProject} onDelete={deleteProject} />
      </section>
    </>
  );
};

export default StudentDashboard;

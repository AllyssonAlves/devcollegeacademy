import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { findCourse } from '../../data/courses';
import { waLink } from '../../data/site';
import StudentProgress from './StudentProgress';
import StudentPortfolio from './StudentPortfolio';

const StudentDashboard = ({ userId }) => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setFailed(false);
    const [perfil, matriculas, progresso, projetos] = await Promise.all([
      supabase.from('perfis').select('nome').eq('id', userId).maybeSingle(),
      supabase.from('matriculas').select('curso_slug, ativa').eq('aluno_id', userId).order('iniciada_em'),
      supabase.from('progresso').select('curso_slug, modulo').eq('aluno_id', userId),
      supabase.from('projetos').select('id, titulo, descricao, link').eq('aluno_id', userId).order('criado_em', { ascending: false })
    ]);
    if ([perfil, matriculas, progresso, projetos].some((r) => r.error)) { setFailed(true); return; }
    setData({ nome: perfil.data?.nome || 'Aluno', matriculas: matriculas.data, progresso: progresso.data, projetos: projetos.data });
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

  const toggle = (curso_slug, modulo, checked) => run(checked
    ? supabase.from('progresso').insert({ aluno_id: userId, curso_slug, modulo })
    : supabase.from('progresso').delete().match({ aluno_id: userId, curso_slug, modulo }));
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

  const enrolled = data.matriculas.map((m) => ({ ...m, course: findCourse(m.curso_slug) })).filter((m) => m.course);

  return (
    <>
      <div className="student-logged-info">
        <span>Olá, {data.nome}!</span>
        <button type="button" className="btn btn-secondary" onClick={() => supabase.auth.signOut({ scope: 'local' })}>Sair</button>
      </div>
      <div role="alert" className="login-error">{error}</div>
      <section className="student-section">
        <h2>Meus cursos</h2>
        {enrolled.length === 0 && (
          <p>Você ainda não está matriculado em um curso. <a className="sp-link" href={waLink('Olá! Entrei na Área do Aluno, mas meu curso não aparece.')} target="_blank" rel="noopener noreferrer">Falar com a escola</a></p>
        )}
        <div className="sp-courses">
          {enrolled.map((m) => (
            <StudentProgress
              key={m.curso_slug}
              course={m.course}
              active={m.ativa}
              busy={busy}
              done={new Set(data.progresso.filter((p) => p.curso_slug === m.curso_slug).map((p) => p.modulo))}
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

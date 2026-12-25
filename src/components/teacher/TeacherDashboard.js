import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import StudentList from './StudentList';
import GroupList from './GroupList';
import '../../styles/teacher.css';

// O Supabase devolve no máximo 1000 linhas por consulta: busca em partes até acabar
const PAGE = 1000;
const fetchAll = async (build) => {
  let rows = [];
  for (;;) {
    const { data, error } = await build().range(rows.length, rows.length + PAGE - 1);
    if (error) throw error;
    rows = rows.concat(data);
    if (data.length < PAGE) return rows;
  }
};

const TeacherDashboard = ({ userId }) => {
  const [data, setData] = useState(null);
  const [state, setState] = useState('loading'); // loading, ready, denied, failed
  const [tab, setTab] = useState('alunos');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const professor = await supabase.from('professores').select('id').eq('id', userId);
      if (professor.error) throw professor.error;
      if (!professor.data.length) { setState('denied'); return; }
      const [alunos, matriculas, aulas, projetos, turmas, gravacoes, aulasDadas, presencas] = await Promise.all([
        fetchAll(() => supabase.from('perfis').select('id, nome, email, responsavel, telefone').order('nome').order('id')),
        fetchAll(() => supabase.from('matriculas').select('aluno_id, curso_slug, ativa, iniciada_em, turma_id').order('aluno_id').order('curso_slug')),
        fetchAll(() => supabase.from('aulas_concluidas').select('aluno_id, curso_slug, modulo, aula, concluida_em').order('aluno_id').order('curso_slug').order('modulo').order('aula')),
        fetchAll(() => supabase.from('projetos').select('id, aluno_id, titulo, descricao, link').order('criado_em', { ascending: false }).order('id')),
        fetchAll(() => supabase.from('turmas').select('id, curso_slug, nome, horario, link_aula, link_classroom, ativa').order('nome').order('id')),
        fetchAll(() => supabase.from('gravacoes').select('id, aula_dada_id, link').order('gravada_em').order('id')),
        fetchAll(() => supabase.from('aulas_dadas').select('id, turma_id, modulo, aula, dada_em').order('dada_em', { ascending: false }).order('modulo', { ascending: false }).order('aula', { ascending: false }).order('id')),
        fetchAll(() => supabase.from('presencas').select('aula_dada_id, aluno_id, presente').order('aula_dada_id').order('aluno_id'))
      ]);
      setData({ alunos, matriculas, aulas, projetos, turmas, gravacoes, aulasDadas, presencas });
      setState('ready');
    } catch (e) {
      setState((s) => (s === 'ready' ? s : 'failed'));
      setError('Não foi possível atualizar os dados. Verifique a internet e tente de novo.');
    }
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  // Executa uma alteração e recarrega. Devolve true se deu certo.
  const run = async (query, duplicated) => {
    setBusy(true); setError('');
    const { error: err } = await query;
    if (err) setError(err.code === '23505' && duplicated ? duplicated : 'Não foi possível salvar. Verifique a internet e tente de novo.');
    else await load();
    setBusy(false);
    return !err;
  };

  if (state === 'loading') return <p role="status">Carregando…</p>;
  if (state === 'failed') {
    return (
      <div role="alert">
        <p>Não foi possível carregar o painel.</p>
        <button type="button" className="btn btn-primary" onClick={() => { setError(''); setState('loading'); load(); }}>Tentar de novo</button>
      </div>
    );
  }
  const signOut = <button type="button" className="btn btn-secondary" onClick={() => supabase.auth.signOut({ scope: 'local' })}>Sair</button>;
  if (state === 'denied') {
    return (
      <>
        <p>Esta conta não tem acesso de professor.</p>
        <div className="tp-actions"><Link className="btn btn-primary" to="/aluno">Ir para a Área do Aluno</Link>{signOut}</div>
      </>
    );
  }

  return (
    <>
      <div className="tp-bar">
        <div className="tp-tabs" role="group" aria-label="Seções do painel">
          <button type="button" aria-pressed={tab === 'alunos'} onClick={() => setTab('alunos')}>Alunos ({data.alunos.length})</button>
          <button type="button" aria-pressed={tab === 'turmas'} onClick={() => setTab('turmas')}>Turmas ({data.turmas.filter((t) => t.ativa).length})</button>
        </div>
        {signOut}
      </div>
      <div role="alert" className="login-error tp-error">{error}</div>
      {tab === 'alunos'
        ? <StudentList data={data} busy={busy} run={run} reload={load} />
        : <GroupList data={data} busy={busy} run={run} />}
    </>
  );
};

export default TeacherDashboard;

import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { COURSES, findCourse } from '../../data/courses';
import { formatDate } from '../../lib/dates';
import { doneMap, summarize } from '../../lib/progress';
import { newPassword } from '../../lib/account';
import ModuleList from '../student/ModuleList';
import GroupOptions from './GroupOptions';
import NewStudent from './NewStudent';
import AccessCard from './AccessCard';
import ParentSummary from './ParentSummary';
import { attendance, parsePhone } from './records';

const Enrollment = ({ student, enrollment, data, busy, run }) => {
  const { aluno_id, curso_slug, ativa, turma_id } = enrollment;
  const course = findCourse(curso_slug);
  const { modules, isDone, pct, count, total, last } = summarize(course, doneMap(data.aulas, aluno_id, curso_slug));
  const update = (values) => run(supabase.from('matriculas').update(values).match({ aluno_id, curso_slug }));
  const toggle = (modulo, aula, checked) => {
    const row = { aluno_id, curso_slug, modulo, aula };
    const table = supabase.from('aulas_concluidas');
    run(checked ? table.insert(row) : table.delete().match(row));
  };
  const [summary, setSummary] = useState(false);
  const classes = attendance(data, aluno_id, curso_slug);
  const missed = classes.filter((c) => !c.presente).length;
  const id = `turma-${aluno_id}-${curso_slug}`;
  return (
    <section className="tp-enrollment" style={{ borderColor: course.color }}>
      <h4>{course.title}{!ativa && ' (pausada)'}</h4>
      <p>{pct}% concluído, {count} de {total} aulas. {last ? `Última aula em ${formatDate(last)}.` : `Matrícula em ${formatDate(enrollment.iniciada_em)}.`}</p>
      {classes.length > 0 && <p>Presença: {classes.length - missed} de {classes.length} {classes.length === 1 ? 'aula' : 'aulas'}{missed > 0 && `, ${missed} ${missed === 1 ? 'falta' : 'faltas'}`}.</p>}
      <div className="tp-row">
        <label htmlFor={id}>Turma</label>
        <select id={id} value={turma_id || ''} disabled={busy} onChange={(e) => update({ turma_id: e.target.value || null })}>
          <GroupOptions groups={data.turmas} slug={curso_slug} current={turma_id} />
        </select>
        <button type="button" className="link-button" disabled={busy} onClick={() => update({ ativa: !ativa })}>{ativa ? 'Pausar matrícula' : 'Reativar matrícula'}</button>
        <button type="button" className="btn btn-secondary" aria-expanded={summary} onClick={() => setSummary(!summary)}>{summary ? 'Fechar resumo' : 'Resumo para os pais'}</button>
      </div>
      {summary && <ParentSummary student={student} course={course} data={data} />}
      <details className="tp-lessons">
        <summary>Ver e corrigir aulas</summary>
        <ModuleList modules={modules} isDone={isDone} disabled={busy} onToggle={toggle} />
      </details>
    </section>
  );
};

const Student = ({ student, data, busy, run, onAccess }) => {
  const [form, setForm] = useState({ nome: student.nome, responsavel: student.responsavel || '', telefone: student.telefone || '' });
  const [error, setError] = useState('');
  const [resetting, setResetting] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const enrollments = data.matriculas.filter((m) => m.aluno_id === student.id && findCourse(m.curso_slug));
  const available = COURSES.filter((c) => !enrollments.some((m) => m.curso_slug === c.slug));
  const [slug, setSlug] = useState('');
  const [group, setGroup] = useState('');
  const projects = data.projetos.filter((p) => p.aluno_id === student.id);

  const saveContact = (e) => {
    e.preventDefault();
    const telefone = parsePhone(form.telefone);
    if (telefone === undefined) { setError('Confira o telefone: use DDD e número.'); return; }
    setError('');
    run(supabase.from('perfis').update({ nome: form.nome.trim(), responsavel: form.responsavel.trim() || null, telefone }).eq('id', student.id));
  };
  const reset = async () => {
    if (!window.confirm(`Gerar uma nova senha para ${student.nome}? A senha atual deixa de funcionar.`)) return;
    setResetting(true); setError('');
    const result = await newPassword(student.id);
    setResetting(false);
    if (result.error) setError(result.error);
    else onAccess({ ...result, nome: student.nome, telefone: student.telefone });
  };
  const enroll = async (e) => {
    e.preventDefault();
    const ok = await run(supabase.from('matriculas').insert({ aluno_id: student.id, curso_slug: slug, turma_id: group || null }));
    if (ok) { setSlug(''); setGroup(''); }
  };

  const summary = enrollments.map((m) => {
    const course = findCourse(m.curso_slug);
    return `${course.title}: ${m.ativa ? `${summarize(course, doneMap(data.aulas, student.id, m.curso_slug)).pct}%` : 'pausada'}`;
  }).join(', ');

  return (
    <details className="tp-card">
      <summary>
        <span><strong>{student.nome}</strong><span className="tp-email">{student.email}</span></span>
        <span className={summary ? '' : 'tp-pending'}>{summary || 'Sem curso'}</span>
      </summary>
      <div className="tp-content">
        <form className="tp-contact" onSubmit={saveContact}>
          <label>Nome do aluno
            <input name="nome" value={form.nome} maxLength={80} pattern=".*\S.*" onChange={change} required />
          </label>
          <label>Nome do responsável
            <input name="responsavel" value={form.responsavel} maxLength={80} onChange={change} />
          </label>
          <label>WhatsApp do responsável
            <input name="telefone" type="tel" value={form.telefone} placeholder="(88) 99999-9999" onChange={change} />
          </label>
          <div className="tp-actions">
            <button type="submit" className="btn btn-secondary" disabled={busy}>Salvar dados</button>
            <button type="button" className="link-button" disabled={resetting} onClick={reset}>{resetting ? 'Gerando…' : 'Gerar nova senha'}</button>
          </div>
        </form>
        <div role="alert" className="login-error tp-error">{error}</div>
        {enrollments.map((m) => <Enrollment key={m.curso_slug} student={student} enrollment={m} data={data} busy={busy} run={run} />)}
        {available.length > 0 && (
          <form className="tp-row" onSubmit={enroll}>
            <label htmlFor={`curso-${student.id}`}>Matricular em</label>
            <select id={`curso-${student.id}`} value={slug} onChange={(e) => { setSlug(e.target.value); setGroup(''); }} required>
              <option value="">Escolha o curso</option>
              {available.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
            </select>
            {slug && (
              <select aria-label="Turma" value={group} onChange={(e) => setGroup(e.target.value)}>
                <GroupOptions groups={data.turmas} slug={slug} />
              </select>
            )}
            <button type="submit" className="btn btn-primary" disabled={busy}>Matricular</button>
          </form>
        )}
        {projects.length > 0 && (
          <>
            <h4>Projetos enviados</h4>
            <ul className="tp-projects">
              {projects.map((p) => (
                <li key={p.id}><strong>{p.titulo}</strong><p>{p.descricao}</p>{p.link && <a className="sp-link" href={p.link} target="_blank" rel="noopener noreferrer">Abrir projeto</a>}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </details>
  );
};

const StudentList = ({ data, busy, run, reload }) => {
  const [creating, setCreating] = useState(false);
  const [access, setAccess] = useState(null); // senha provisória, mostrada uma única vez
  const showAccess = (value) => { setCreating(false); setAccess(value); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const [search, setSearch] = useState('');
  const plain = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const found = data.alunos.filter((a) => plain(`${a.nome} ${a.email}`).includes(plain(search.trim())));
  return (
    <section>
      {access && <AccessCard key={access.senha} access={access} onClose={() => setAccess(null)} />}
      {creating
        ? <NewStudent groups={data.turmas} reload={reload} onCreated={showAccess} onClose={() => setCreating(false)} />
        : <button type="button" className="btn btn-primary" onClick={() => { setAccess(null); setCreating(true); }}>Adicionar aluno</button>}
      <div className="tp-row">
        <label htmlFor="busca">Buscar aluno</label>
        <input id="busca" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nome ou e-mail" />
      </div>
      {found.length === 0 && <p>Nenhum aluno encontrado.</p>}
      {found.map((a) => <Student key={a.id} student={a} data={data} busy={busy} run={run} onAccess={showAccess} />)}
    </section>
  );
};

export default StudentList;

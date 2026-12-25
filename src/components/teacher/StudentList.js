import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { COURSES, findCourse } from '../../data/courses';
import { SUPABASE } from '../../data/site';
import { formatDate } from '../../lib/dates';
import { doneMap, summarize } from '../../lib/progress';
import ModuleList from '../student/ModuleList';

const usersUrl = `https://supabase.com/dashboard/project/${new URL(SUPABASE.url).hostname.split('.')[0]}/auth/users`;

const GroupOptions = ({ groups, slug, current }) => (
  <>
    <option value="">Sem turma</option>
    {groups.filter((t) => t.curso_slug === slug && (t.ativa || t.id === current)).map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
  </>
);

const Enrollment = ({ enrollment, data, busy, run }) => {
  const { aluno_id, curso_slug, ativa, turma_id } = enrollment;
  const course = findCourse(curso_slug);
  const { modules, isDone, pct, count, total, last } = summarize(course, doneMap(data.aulas, aluno_id, curso_slug));
  const update = (values) => run(supabase.from('matriculas').update(values).match({ aluno_id, curso_slug }));
  const toggle = (modulo, aula, checked) => {
    const row = { aluno_id, curso_slug, modulo, aula };
    const table = supabase.from('aulas_concluidas');
    run(checked ? table.insert(row) : table.delete().match(row));
  };
  const id = `turma-${aluno_id}-${curso_slug}`;
  return (
    <section className="tp-enrollment" style={{ borderColor: course.color }}>
      <h4>{course.title}{!ativa && ' (pausada)'}</h4>
      <p>{pct}% concluído, {count} de {total} aulas. {last ? `Última aula em ${formatDate(last)}.` : `Matrícula em ${formatDate(enrollment.iniciada_em)}.`}</p>
      <div className="tp-row">
        <label htmlFor={id}>Turma</label>
        <select id={id} value={turma_id || ''} disabled={busy} onChange={(e) => update({ turma_id: e.target.value || null })}>
          <GroupOptions groups={data.turmas} slug={curso_slug} current={turma_id} />
        </select>
        <button type="button" className="link-button" disabled={busy} onClick={() => update({ ativa: !ativa })}>{ativa ? 'Pausar matrícula' : 'Reativar matrícula'}</button>
      </div>
      <details className="tp-lessons">
        <summary>Ver e corrigir aulas</summary>
        <ModuleList modules={modules} isDone={isDone} disabled={busy} onToggle={toggle} />
      </details>
    </section>
  );
};

const Student = ({ student, data, busy, run }) => {
  const [name, setName] = useState(student.nome);
  const enrollments = data.matriculas.filter((m) => m.aluno_id === student.id && findCourse(m.curso_slug));
  const available = COURSES.filter((c) => !enrollments.some((m) => m.curso_slug === c.slug));
  const [slug, setSlug] = useState('');
  const [group, setGroup] = useState('');
  const projects = data.projetos.filter((p) => p.aluno_id === student.id);

  const rename = (e) => { e.preventDefault(); run(supabase.from('perfis').update({ nome: name.trim() }).eq('id', student.id)); };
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
        <form className="tp-row" onSubmit={rename}>
          <label htmlFor={`nome-${student.id}`}>Nome</label>
          <input id={`nome-${student.id}`} value={name} maxLength={80} pattern=".*\S.*" onChange={(e) => setName(e.target.value)} required />
          <button type="submit" className="link-button" disabled={busy || name.trim() === student.nome}>Salvar nome</button>
        </form>
        {enrollments.map((m) => <Enrollment key={m.curso_slug} enrollment={m} data={data} busy={busy} run={run} />)}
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

const StudentList = ({ data, busy, run }) => {
  const [search, setSearch] = useState('');
  const plain = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const found = data.alunos.filter((a) => plain(`${a.nome} ${a.email}`).includes(plain(search.trim())));
  return (
    <section>
      <details className="tp-help">
        <summary>Como adicionar um aluno novo</summary>
        <ol>
          <li><a className="sp-link" href={usersUrl} target="_blank" rel="noopener noreferrer">Abra os usuários no Supabase</a> e escolha Add user, Create new user.</li>
          <li>Informe o e-mail do responsável e uma senha provisória, com Auto Confirm User marcado.</li>
          <li>Recarregue esta página. A conta aparece como "Sem curso": coloque o nome e faça a matrícula.</li>
        </ol>
      </details>
      <div className="tp-row">
        <label htmlFor="busca">Buscar aluno</label>
        <input id="busca" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nome ou e-mail" />
      </div>
      {found.length === 0 && <p>Nenhum aluno encontrado.</p>}
      {found.map((a) => <Student key={a.id} student={a} data={data} busy={busy} run={run} />)}
    </section>
  );
};

export default StudentList;

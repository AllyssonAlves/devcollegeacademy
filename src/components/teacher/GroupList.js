import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { COURSES, findCourse } from '../../data/courses';
import { formatDate } from '../../lib/dates';
import LessonForm from './LessonForm';

const GroupForm = ({ group, busy, run, onClose }) => {
  const [form, setForm] = useState({
    curso_slug: group?.curso_slug || '', nome: group?.nome || '', horario: group?.horario || '',
    link_aula: group?.link_aula || '', link_classroom: group?.link_classroom || ''
  });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const values = {
      nome: form.nome.trim(), horario: form.horario.trim() || null,
      link_aula: form.link_aula.trim() || null, link_classroom: form.link_classroom.trim() || null
    };
    const table = supabase.from('turmas');
    const ok = await run(group ? table.update(values).eq('id', group.id) : table.insert({ ...values, curso_slug: form.curso_slug }));
    if (ok) onClose();
  };
  return (
    <form className="tp-form" onSubmit={submit}>
      {!group && (
        <label>Curso
          <select name="curso_slug" value={form.curso_slug} onChange={change} required>
            <option value="">Escolha o curso</option>
            {COURSES.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
          </select>
        </label>
      )}
      <label>Nome da turma
        <input name="nome" value={form.nome} onChange={change} maxLength={80} pattern=".*\S.*" placeholder="Python, terça à noite" required />
      </label>
      <label>Dia e horário
        <input name="horario" value={form.horario} onChange={change} maxLength={120} placeholder="Terças, das 19h às 20h" />
      </label>
      <label>Link do Google Meet
        <input name="link_aula" type="url" value={form.link_aula} onChange={change} pattern="https://meet\.google\.com/.+" title="O link começa com https://meet.google.com/" placeholder="https://meet.google.com/..." />
      </label>
      <label>Link da turma no Classroom (opcional)
        <input name="link_classroom" type="url" value={form.link_classroom} onChange={change} pattern="https://classroom\.google\.com/.+" title="O link começa com https://classroom.google.com/" placeholder="https://classroom.google.com/..." />
      </label>
      <div className="tp-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>Salvar turma</button>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
};

const Group = ({ group, data, busy, run }) => {
  const [mode, setMode] = useState(null); // null, 'edit' ou 'lesson'
  const [notice, setNotice] = useState('');
  const course = findCourse(group.curso_slug);
  const enrollments = data.matriculas.filter((m) => m.turma_id === group.id && m.ativa);
  const students = data.alunos.filter((a) => enrollments.some((m) => m.aluno_id === a.id));
  const recordings = data.gravacoes.filter((g) => g.turma_id === group.id);
  const open = (next) => { setNotice(''); setMode(next); };
  const remove = (r) => {
    if (window.confirm('Tirar esta gravação da Área do Aluno? O vídeo continua no YouTube ou no Drive.')) run(supabase.from('gravacoes').delete().eq('id', r.id));
  };

  return (
    <article className="tp-group" style={{ borderColor: course.color }}>
      <h3>{group.nome}</h3>
      <p>{[course.title, group.horario, `${students.length} ${students.length === 1 ? 'aluno' : 'alunos'}`].filter(Boolean).join(' · ')}</p>
      {students.length > 0 && <p>{students.map((s) => s.nome).join(', ')}</p>}
      <div role="status" className="login-notice">{notice}</div>
      {mode === 'edit' && <GroupForm group={group} busy={busy} run={run} onClose={() => setMode(null)} />}
      {mode === 'lesson' && (
        <LessonForm group={group} course={course} students={students} lessonsDone={data.aulas} recordings={recordings} busy={busy} run={run} onClose={() => setMode(null)} onSaved={() => { setMode(null); setNotice('Aula registrada. Os alunos já podem ver.'); }} />
      )}
      {!mode && (
        <div className="tp-actions">
          {group.ativa && <button type="button" className="btn btn-primary" onClick={() => open('lesson')}>Registrar aula dada</button>}
          {group.ativa && group.link_aula && <a className="btn btn-secondary" href={group.link_aula} target="_blank" rel="noopener noreferrer">Abrir o Meet</a>}
          <button type="button" className="link-button" onClick={() => open('edit')}>Editar</button>
          <button type="button" className="link-button" disabled={busy} onClick={() => run(supabase.from('turmas').update({ ativa: !group.ativa }).eq('id', group.id))}>{group.ativa ? 'Encerrar turma' : 'Reabrir turma'}</button>
        </div>
      )}
      {recordings.length > 0 && (
        <details className="tp-lessons">
          <summary>Gravações ({recordings.length})</summary>
          <ul className="tp-recordings">
            {recordings.map((r) => (
              <li key={r.id}>
                <span>Módulo {r.modulo}, aula {r.aula}, em {formatDate(r.gravada_em)}</span>
                <a className="sp-link" href={r.link} target="_blank" rel="noopener noreferrer">Abrir</a>
                <button type="button" className="link-button" disabled={busy} onClick={() => remove(r)}>Remover</button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
};

const GroupList = ({ data, busy, run }) => {
  const [creating, setCreating] = useState(false);
  const active = data.turmas.filter((t) => t.ativa);
  const closed = data.turmas.filter((t) => !t.ativa);
  const render = (t) => <Group key={t.id} group={t} data={data} busy={busy} run={run} />;
  return (
    <section>
      {creating
        ? <GroupForm busy={busy} run={run} onClose={() => setCreating(false)} />
        : <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>Criar turma</button>}
      {active.length === 0 && !creating && <p className="tp-empty">Crie a primeira turma e depois escolha a turma de cada aluno na lista de alunos.</p>}
      {active.map(render)}
      {closed.length > 0 && <details className="tp-lessons"><summary>Turmas encerradas ({closed.length})</summary>{closed.map(render)}</details>}
    </section>
  );
};

export default GroupList;

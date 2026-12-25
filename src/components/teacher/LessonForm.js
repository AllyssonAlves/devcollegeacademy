import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { LESSONS } from '../../data/lessons';
import { today } from '../../lib/dates';
import { parseVideo } from '../../lib/video';

// Sugere a primeira aula que ainda não foi dada para a turma
const suggest = (modules, students, lessonsDone, recordings, slug) => {
  const given = new Set([
    ...recordings.map((r) => `${r.modulo}-${r.aula}`),
    ...lessonsDone.filter((x) => x.curso_slug === slug && students.some((s) => s.id === x.aluno_id)).map((x) => `${x.modulo}-${x.aula}`)
  ]);
  for (let m = 1; m <= modules.length; m += 1) {
    for (let a = 1; a <= modules[m - 1].lessons.length; a += 1) if (!given.has(`${m}-${a}`)) return `${m}-${a}`;
  }
  return '1-1';
};

const LessonForm = ({ group, course, students, lessonsDone, recordings, busy, run, onClose, onSaved }) => {
  const modules = LESSONS[course.slug];
  const [lesson, setLesson] = useState(() => suggest(modules, students, lessonsDone, recordings, course.slug));
  const [date, setDate] = useState(today);
  const [link, setLink] = useState('');
  const [present, setPresent] = useState(() => students.map((s) => s.id));
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const video = link.trim() ? parseVideo(link) : null;
    if (link.trim() && !video) { setError('Este link não parece ser de um vídeo do YouTube ou do Google Drive.'); return; }
    if (!video && !present.length) { setError('Cole o link da gravação ou marque quem participou.'); return; }
    setError('');
    const [modulo, aula] = lesson.split('-').map(Number);
    const ok = await run(supabase.rpc('registrar_aula', {
      p_turma: group.id, p_modulo: modulo, p_aula: aula, p_data: date, p_link: video ? video.link : null, p_alunos: present
    }));
    if (ok) onSaved();
  };

  return (
    <form className="tp-form" onSubmit={submit}>
      <label>Aula
        <select value={lesson} onChange={(e) => setLesson(e.target.value)}>
          {modules.map((m, i) => (
            <optgroup key={course.lessons[i].title} label={`${i + 1}. ${course.lessons[i].title}`}>
              {m.lessons.map((title, j) => <option key={title} value={`${i + 1}-${j + 1}`}>{`${i + 1}.${j + 1} ${title}`}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <label>Data
        <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} required />
      </label>
      <label>Link da gravação (opcional)
        <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/..." aria-describedby="dica-video" />
      </label>
      <p id="dica-video" className="tp-hint">No YouTube, deixe o vídeo como "Não listado". No Drive, compartilhe o arquivo com o e-mail de cada família.</p>
      {students.length > 0 ? (
        <fieldset>
          <legend>Quem participou</legend>
          {students.map((s) => (
            <label key={s.id} className="tp-check">
              <input type="checkbox" checked={present.includes(s.id)} onChange={(e) => setPresent(e.target.checked ? [...present, s.id] : present.filter((x) => x !== s.id))} />
              {s.nome}
            </label>
          ))}
          <p className="tp-hint">A aula fica concluída para quem participou. Quem faltou também vê a gravação.</p>
        </fieldset>
      ) : <p>Esta turma ainda não tem alunos.</p>}
      <div role="alert" className="login-error tp-error">{error}</div>
      <div className="tp-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>Registrar aula</button>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
};

export default LessonForm;

import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { LESSONS } from '../../data/lessons';
import { formatDate } from '../../lib/dates';
import { parseVideo } from '../../lib/video';

const ClassRecord = ({ record, course, students, data, busy, run }) => {
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const presence = new Map(data.presencas.filter((p) => p.aula_dada_id === record.id).map((p) => [p.aluno_id, p.presente]));
  const recordings = data.gravacoes.filter((g) => g.aula_dada_id === record.id);
  // Quem estava na lista no dia e quem entrou na turma depois
  const people = data.alunos.filter((a) => presence.has(a.id) || students.some((s) => s.id === a.id));
  const present = [...presence.values()].filter(Boolean).length;
  const title = LESSONS[course.slug][record.modulo - 1]?.lessons[record.aula - 1];

  const addLink = async (e) => {
    e.preventDefault();
    const video = parseVideo(link);
    if (!video) { setError('Este link não parece ser de um vídeo do YouTube ou do Google Drive.'); return; }
    setError('');
    const { turma_id, modulo, aula, dada_em } = record;
    if (await run(supabase.from('gravacoes').insert({ turma_id, modulo, aula, gravada_em: dada_em, link: video.link, aula_dada_id: record.id }))) setLink('');
  };
  const removeLink = (r) => {
    if (window.confirm('Tirar esta gravação da Área do Aluno? O vídeo continua no YouTube ou no Drive.')) run(supabase.from('gravacoes').delete().eq('id', r.id));
  };
  const remove = () => {
    if (window.confirm('Excluir o registro desta aula? A presença, a gravação e o progresso que ele marcou serão apagados.')) run(supabase.rpc('excluir_aula', { p_aula_dada: record.id }));
  };

  return (
    <details className="tp-class">
      <summary>
        <strong>{record.modulo}.{record.aula} {title}</strong><br />
        {formatDate(record.dada_em)}, {presence.size ? `${present} de ${presence.size} presentes` : 'sem lista de presença'}, {recordings.length ? 'com gravação' : 'sem gravação'}
      </summary>
      <div className="tp-class-body">
        {people.length > 0 && <h5>Presença</h5>}
        {people.map((a) => (
          <label key={a.id} className="tp-check">
            <input type="checkbox" checked={presence.get(a.id) === true} disabled={busy} onChange={(e) => run(supabase.rpc('marcar_presenca', { p_aula_dada: record.id, p_aluno: a.id, p_presente: e.target.checked }))} />
            {a.nome}{!presence.has(a.id) && ' (não estava na lista)'}
          </label>
        ))}
        <h5>Gravação</h5>
        <ul className="tp-recordings">
          {recordings.map((r) => (
            <li key={r.id}>
              <a className="sp-link" href={r.link} target="_blank" rel="noopener noreferrer">Abrir gravação</a>
              <button type="button" className="link-button" disabled={busy} onClick={() => removeLink(r)}>Remover</button>
            </li>
          ))}
        </ul>
        <form className="tp-row" onSubmit={addLink}>
          <input type="url" aria-label="Link da gravação" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/..." required />
          <button type="submit" className="btn btn-secondary" disabled={busy}>Adicionar gravação</button>
        </form>
        <div role="alert" className="login-error tp-error">{error}</div>
        <button type="button" className="link-button" disabled={busy} onClick={remove}>Excluir este registro</button>
      </div>
    </details>
  );
};

const ClassHistory = ({ classes, ...props }) => (
  <details className="tp-lessons">
    <summary>Aulas dadas ({classes.length})</summary>
    {classes.map((c) => <ClassRecord key={c.id} record={c} {...props} />)}
  </details>
);

export default ClassHistory;

import React from 'react';

// Um curso do aluno, com os módulos que ele já concluiu.
const StudentProgress = ({ course, active, done, busy, onToggle }) => {
  const modules = course.lessons;
  const count = modules.filter((_, i) => done.has(i + 1)).length;
  const pct = Math.round((count / modules.length) * 100);
  const nextIndex = modules.findIndex((_, i) => !done.has(i + 1));

  return (
    <article className="sp-course">
      <h3>{course.title}</h3>
      <div className="sp-bar" role="progressbar" aria-label={`Progresso em ${course.title}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <span style={{ width: `${pct}%` }} />
      </div>
      <p className="sp-summary">
        {count} de {modules.length} módulos concluídos.{' '}
        {nextIndex === -1 ? <strong>Curso completo! Fale com a escola sobre o certificado.</strong> : <>Próximo: <strong>{modules[nextIndex].title}</strong></>}
      </p>
      {!active && <p className="sp-summary">Matrícula pausada. Fale com a escola para continuar.</p>}
      <ol className="sp-modules">
        {modules.map((m, i) => (
          <li key={m.id}>
            <label>
              <input type="checkbox" checked={done.has(i + 1)} disabled={busy || !active} onChange={(e) => onToggle(course.slug, i + 1, e.target.checked)} />
              <span>{i + 1}. {m.title}</span>
            </label>
          </li>
        ))}
      </ol>
    </article>
  );
};

export default StudentProgress;

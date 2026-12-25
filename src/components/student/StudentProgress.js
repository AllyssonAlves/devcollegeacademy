import React from 'react';
import { Link } from 'react-router-dom';
import { waLink } from '../../data/site';

const formatDate = (value) => {
  // Datas sem horário (AAAA-MM-DD) são lidas como dia local, para não voltar um dia
  const date = value.length === 10 ? new Date(`${value}T12:00:00`) : new Date(value);
  return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
};
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Curso em que o aluno está matriculado: status, próxima aula e módulos.
const StudentProgress = ({ course, modules, enrollment, done, onToggle }) => {
  const active = enrollment.ativa;
  const isDone = (m, a) => done.has(`${m}-${a}`);
  const list = modules.map((mod, i) => ({
    ...mod,
    number: i + 1,
    title: course.lessons[i].title,
    count: mod.lessons.filter((_, j) => isDone(i + 1, j + 1)).length
  }));
  const total = list.reduce((n, m) => n + m.lessons.length, 0);
  const count = list.reduce((n, m) => n + m.count, 0);
  const pct = count === total ? 100 : Math.min(99, Math.round((count / total) * 100));
  const modulesDone = list.filter((m) => m.count === m.lessons.length).length;

  const current = list.find((m) => m.count < m.lessons.length);
  const nextIndex = current ? current.lessons.findIndex((_, j) => !isDone(current.number, j + 1)) : -1;
  const last = [...done.values()].sort().pop();

  let status = 'Em andamento';
  if (!current) status = 'Concluído';
  else if (!active) status = 'Matrícula pausada';
  else if (count === 0) status = 'Pronto para começar';

  return (
    <article className="sp-course">
      <header className="sp-head" style={{ background: course.color }}>
        <div>
          <h3>{course.title}</h3>
          <p>Matrícula em {formatDate(enrollment.iniciada_em)}</p>
        </div>
        <p className="sp-status">{status}</p>
      </header>

      <div className="sp-body">
        <div className="sp-numbers">
          <strong className="sp-pct">{pct}%</strong>
          <span>{count} de {total} aulas</span>
          <span>{modulesDone} de {plural(list.length, 'módulo', 'módulos')}</span>
        </div>
        <div className="sp-bar" role="progressbar" aria-label={`Progresso em ${course.title}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <span style={{ width: `${pct}%`, background: course.color }} />
        </div>
        {last && <p className="sp-last">Última aula concluída em {formatDate(last)}</p>}

        {!current && (
          <div className="sp-next">
            <h4>Parabéns, você completou o curso!</h4>
            <a className="btn btn-primary" href={waLink(`Olá! Concluí o curso de ${course.title} e gostaria de saber sobre o certificado.`)} target="_blank" rel="noopener noreferrer">Pedir o certificado</a>
          </div>
        )}
        {current && !active && (
          <div className="sp-next">
            <h4>Sua matrícula está pausada</h4>
            <p>Seu progresso continua guardado.</p>
            <a className="btn btn-primary" href={waLink(`Olá! Quero retomar o curso de ${course.title}.`)} target="_blank" rel="noopener noreferrer">Falar com a escola</a>
          </div>
        )}
        {current && active && (
          <div className="sp-next">
            <p>{count === 0 ? 'Comece por aqui' : 'Continue daqui'}: módulo {current.number}, aula {nextIndex + 1}</p>
            <h4>{current.lessons[nextIndex]}</h4>
            <button type="button" className="btn btn-primary" onClick={() => onToggle(course.slug, current.number, nextIndex + 1, true)}>Marcar como concluída</button>
          </div>
        )}

        <h4 className="sp-list-title">Módulos</h4>
        {list.map((m) => (
          <details key={m.number} className="sp-module">
            <summary>
              <span className="sp-module-title">{m.number}. {m.title}</span>
              <span className={m.count === m.lessons.length ? 'sp-ok' : ''}>
                {m.count === m.lessons.length ? '✓ Concluído' : m.count === 0 ? 'Não iniciado' : `${m.count} de ${m.lessons.length} aulas`}
              </span>
            </summary>
            <ol className="sp-modules">
              {m.lessons.map((title, j) => (
                <li key={title}>
                  <label>
                    <input type="checkbox" checked={isDone(m.number, j + 1)} disabled={!active} onChange={(e) => onToggle(course.slug, m.number, j + 1, e.target.checked)} />
                    <span>Aula {j + 1}: {title}</span>
                  </label>
                </li>
              ))}
            </ol>
            <p className="sp-project"><strong>Projeto do módulo:</strong> {m.project}</p>
          </details>
        ))}
        <Link className="sp-link" to={`/cursos/${course.slug}`}>Ver a página do curso</Link>
      </div>
    </article>
  );
};

export default StudentProgress;

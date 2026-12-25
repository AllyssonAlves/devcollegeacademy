import React from 'react';
import { Link } from 'react-router-dom';
import { waLink } from '../../data/site';
import { formatDate } from '../../lib/dates';
import { summarize } from '../../lib/progress';
import ModuleList from './ModuleList';
import Recording from './Recording';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Curso em que o aluno está matriculado: status, próxima aula e módulos.
const StudentProgress = ({ course, enrollment, group, recordings, done, onToggle }) => {
  const active = enrollment.ativa;
  const { modules: list, total, count, current, isDone, pct, nextLesson, last } = summarize(course, done);
  const modulesDone = list.filter((m) => m.count === m.lessons.length).length;
  const latest = recordings[recordings.length - 1];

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

        {active && group && (
          <div className="sp-group">
            <h4>Turma {group.nome}</h4>
            {group.horario && <p>{group.horario}</p>}
            <div className="sp-group-links">
              {group.link_aula && <a className="btn btn-primary" href={group.link_aula} target="_blank" rel="noopener noreferrer">Entrar na aula</a>}
              {group.link_classroom && <a className="sp-link" href={group.link_classroom} target="_blank" rel="noopener noreferrer">Abrir no Google Classroom</a>}
            </div>
            {latest && <Recording link={latest.link} title={list[latest.modulo - 1].lessons[latest.aula - 1]} label={`Assistir à última gravação, de ${formatDate(latest.gravada_em)}`} />}
          </div>
        )}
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
            <p>{count === 0 ? 'Comece por aqui' : 'Continue daqui'}: módulo {current.number}, aula {nextLesson}</p>
            <h4>{current.lessons[nextLesson - 1]}</h4>
            <button type="button" className="btn btn-primary" onClick={() => onToggle(course.slug, current.number, nextLesson, true)}>Marcar como concluída</button>
          </div>
        )}

        <h4 className="sp-list-title">Módulos</h4>
        <ModuleList modules={list} isDone={isDone} disabled={!active} recordings={recordings} onToggle={(m, a, checked) => onToggle(course.slug, m, a, checked)} />
        <Link className="sp-link" to={`/cursos/${course.slug}`}>Ver a página do curso</Link>
      </div>
    </article>
  );
};

export default StudentProgress;

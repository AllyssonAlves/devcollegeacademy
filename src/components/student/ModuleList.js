import React from 'react';
import Recording from './Recording';

const ModuleList = ({ modules, isDone, disabled, onToggle, recordings = [] }) => modules.map((m) => (
  <details key={m.number} className="sp-module">
    <summary>
      <span className="sp-module-title">{m.number}. {m.title}</span>
      <span className={m.count === m.lessons.length ? 'sp-ok' : ''}>
        {m.count === m.lessons.length ? '✓ Concluído' : m.count === 0 ? 'Não iniciado' : `${m.count} de ${m.lessons.length} aulas`}
      </span>
    </summary>
    <ol className="sp-modules">
      {m.lessons.map((title, j) => {
        const videos = recordings.filter((r) => r.modulo === m.number && r.aula === j + 1);
        return (
          <li key={title}>
            <label>
              <input type="checkbox" checked={isDone(m.number, j + 1)} disabled={disabled} onChange={(e) => onToggle(m.number, j + 1, e.target.checked)} />
              <span>Aula {j + 1}: {title}</span>
            </label>
            {videos.map((r, k) => (
              <Recording key={r.id} link={r.link} title={title} label={videos.length > 1 ? `Assistir à gravação, parte ${k + 1}` : undefined} />
            ))}
          </li>
        );
      })}
    </ol>
    <p className="sp-project"><strong>Projeto do módulo:</strong> {m.project}</p>
  </details>
));

export default ModuleList;

import React, { useState } from 'react';
import { SITE_URL, waTo } from '../../data/site';
import { daysAgo, localDate, shortDate, today } from '../../lib/dates';
import { doneMap, summarize } from '../../lib/progress';
import { attendance } from './records';

const MAX = 12;

export const buildSummary = (student, course, data, days) => {
  const done = doneMap(data.aulas, student.id, course.slug);
  const { modules, pct, count, total, current, nextLesson } = summarize(course, done);
  const since = days ? daysAgo(days) : '';
  const titleOf = (m, a) => modules[m - 1]?.lessons[a - 1] || `módulo ${m}, aula ${a}`;

  const lessons = [...done.entries()]
    .map(([key, when]) => { const [m, a] = key.split('-').map(Number); return { m, a, date: localDate(when) }; })
    .filter((x) => x.date >= since)
    .sort((x, y) => x.date.localeCompare(y.date) || x.m - y.m || x.a - y.a);
  const classes = attendance(data, student.id, course.slug).filter((c) => c.dada_em >= since);
  const missed = classes.filter((c) => !c.presente);

  const lines = [
    `Olá${student.responsavel ? `, ${student.responsavel}` : ''}! Este é o resumo de ${student.nome} no curso de ${course.title} da DevCollege Academy.`, '',
    days ? `Período: ${shortDate(since)} a ${shortDate(today())}` : 'Período: desde o início do curso', ''
  ];
  if (lessons.length) {
    lines.push(`*Aulas feitas (${lessons.length})*`);
    if (lessons.length > MAX) lines.push(`As ${MAX} mais recentes:`);
    lessons.slice(-MAX).forEach((x) => lines.push(`- ${shortDate(x.date)}: ${titleOf(x.m, x.a)}`));
  } else {
    lines.push('Nenhuma aula concluída neste período.');
  }
  if (classes.length) {
    lines.push('', `*Presença:* ${classes.length - missed.length} de ${classes.length} ${classes.length === 1 ? 'aula' : 'aulas'}`);
    missed.slice(-MAX).forEach((c) => lines.push(`- Faltou em ${shortDate(c.dada_em)}: ${titleOf(c.modulo, c.aula)}`));
  }
  lines.push('', `*Progresso no curso:* ${count} de ${total} aulas (${pct}%)`);
  lines.push(current ? `*Próxima aula:* ${titleOf(current.number, nextLesson)}` : 'O curso está completo. Parabéns!');
  lines.push('', `Acompanhe pela Área do Aluno: ${SITE_URL}/aluno/`);
  return lines.join('\n');
};

const ParentSummary = ({ student, course, data }) => {
  const [days, setDays] = useState(30);
  const [text, setText] = useState(() => buildSummary(student, course, data, 30));
  const change = (e) => { const n = Number(e.target.value); setDays(n); setText(buildSummary(student, course, data, n)); };
  return (
    <div className="tp-summary">
      <label>Período
        <select value={days} onChange={change}>
          <option value={7}>Últimos 7 dias</option>
          <option value={30}>Últimos 30 dias</option>
          <option value={0}>Desde o início</option>
        </select>
      </label>
      <label>Mensagem (você pode editar)
        <textarea value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      {!student.telefone && <p className="tp-hint">Sem telefone salvo, o WhatsApp pergunta para quem enviar.</p>}
      <div className="tp-actions">
        <a className="btn btn-primary" href={waTo(student.telefone, text)} target="_blank" rel="noopener noreferrer">Abrir no WhatsApp</a>
      </div>
    </div>
  );
};

export default ParentSummary;

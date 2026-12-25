import { LESSONS } from '../data/lessons';

// done: Map com a chave "módulo-aula" e a data em que a aula foi concluída
export const doneMap = (rows, alunoId, slug) => new Map(rows
  .filter((x) => x.curso_slug === slug && (!alunoId || x.aluno_id === alunoId))
  .map((x) => [`${x.modulo}-${x.aula}`, x.concluida_em]));

export const summarize = (course, done) => {
  const isDone = (m, a) => done.has(`${m}-${a}`);
  const modules = LESSONS[course.slug].map((mod, i) => ({
    ...mod,
    number: i + 1,
    title: course.lessons[i].title,
    count: mod.lessons.filter((_, j) => isDone(i + 1, j + 1)).length
  }));
  const total = modules.reduce((n, m) => n + m.lessons.length, 0);
  const count = modules.reduce((n, m) => n + m.count, 0);
  const current = modules.find((m) => m.count < m.lessons.length);
  return {
    modules, total, count, current, isDone,
    pct: count === total ? 100 : Math.min(99, Math.round((count / total) * 100)),
    nextLesson: current ? current.lessons.findIndex((_, j) => !isDone(current.number, j + 1)) + 1 : null,
    last: [...done.values()].sort().pop()
  };
};

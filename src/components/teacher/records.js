// Aulas do curso em que o aluno estava na lista de presença, da mais antiga para a mais nova
export const attendance = (data, alunoId, slug) => {
  const groups = new Set(data.turmas.filter((t) => t.curso_slug === slug).map((t) => t.id));
  const mine = new Map(data.presencas.filter((p) => p.aluno_id === alunoId).map((p) => [p.aula_dada_id, p.presente]));
  return data.aulasDadas
    .filter((d) => groups.has(d.turma_id) && mine.has(d.id))
    .map((d) => ({ ...d, presente: mine.get(d.id) }))
    .reverse();
};

// Só números, com o código do Brasil. null: vazio. undefined: inválido.
export const parsePhone = (value) => {
  const digits = value.replace(/\D/g, '').replace(/^0+/, '');
  if (!digits) return value.trim() ? undefined : null;
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits.length >= 12 && digits.length <= 15 ? digits : undefined;
};

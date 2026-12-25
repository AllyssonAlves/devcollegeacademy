import React from 'react';

const GroupOptions = ({ groups, slug, current }) => (
  <>
    <option value="">Sem turma</option>
    {groups.filter((t) => t.curso_slug === slug && (t.ativa || t.id === current)).map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
  </>
);

export default GroupOptions;

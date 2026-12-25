export const formatDate = (value) => {
  // Datas sem horário (AAAA-MM-DD) são lidas como dia local, para não voltar um dia
  const date = value.length === 10 ? new Date(`${value}T12:00:00`) : new Date(value);
  return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
};

// AAAA-MM-DD no fuso de quem está usando o site
export const localDate = (value) => {
  const d = new Date(value);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
export const today = () => localDate(Date.now());
export const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return localDate(d); };
export const shortDate = (date) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

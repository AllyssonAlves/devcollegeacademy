// Contatos e textos gerais do site. Altere aqui para mudar em todas as páginas.
export const CONTACT = {
  email: 'devcollegeacademy@gmail.com',
  phone: '(88) 99481-4505',
  whatsapp: '5588994814505',
  address: 'Atendimento remoto'
};

// Endereço de um arquivo da pasta public, também quando o site fica em um subdiretório
export const assetUrl = (path = '') => {
  const base = process.env.PUBLIC_URL || '';
  if (/^(https?:|data:)/.test(path) || (base && path.startsWith(base))) return path;
  return `${base}/${path.replace(/^\/+/, '')}`;
};

export const waLink = (message) =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;

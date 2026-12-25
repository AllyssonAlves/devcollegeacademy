// Contatos e textos gerais do site. Altere aqui para mudar em todas as páginas.
export const CONTACT = {
  email: 'devcollegeacademy@gmail.com',
  phone: '(88) 99481-4505',
  whatsapp: '5588994814505',
  address: 'Atendimento remoto'
};

// Conexão da Área do Aluno com o Supabase. Estes dois dados são públicos: quem protege
// as informações são as regras do banco. Nunca coloque aqui a chave secreta (sb_secret_...).
export const SUPABASE = {
  url: 'https://illsfmgzrawdoaouakzl.supabase.co',
  key: 'sb_publishable_GmG90_EtFKTFjvZbqD8KbQ_kCkTl1_g'
};

// Endereço de um arquivo da pasta public, também quando o site fica em um subdiretório
export const assetUrl = (path = '') => {
  const base = process.env.PUBLIC_URL || '';
  if (/^(https?:|data:)/.test(path) || (base && path.startsWith(base))) return path;
  return `${base}/${path.replace(/^\/+/, '')}`;
};

export const waLink = (message) =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;

// Endereço público do site, usado nas mensagens enviadas às famílias
export const SITE_URL = 'https://allyssonalves.github.io/devcollegeacademy';

// Mensagem para outra pessoa. Sem telefone, o WhatsApp pergunta para quem enviar.
export const waTo = (phone, message) =>
  `https://wa.me/${phone || ''}?text=${encodeURIComponent(message)}`;

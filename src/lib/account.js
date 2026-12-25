import { supabase } from './supabase';

const MESSAGES = {
  email_existe: 'Já existe uma conta com este e-mail. Cada aluno precisa de um e-mail diferente.',
  dados: 'Confira o nome e o e-mail.',
  sem_permissao: 'Seu acesso de professor não foi reconhecido. Saia e entre de novo.',
  professor: 'Não é possível trocar a senha de um professor por aqui.'
};

// Contas são criadas pela função "conta-aluno", que roda dentro do Supabase
const call = async (body) => {
  const { data, error } = await supabase.functions.invoke('conta-aluno', { body });
  if (!error) return data;
  let code;
  try { code = (await error.context.json()).erro; } catch (e) { /* sem resposta da função */ }
  return { error: MESSAGES[code] || 'Não foi possível concluir. Verifique a internet e tente de novo.' };
};

export const createAccount = (nome, email) => call({ acao: 'criar', nome, email });
export const newPassword = (id) => call({ acao: 'nova_senha', id });

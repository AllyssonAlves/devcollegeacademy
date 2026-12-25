import { createClient } from '@supabase/supabase-js';
import { SUPABASE } from '../data/site';

const url = (process.env.REACT_APP_SUPABASE_URL || SUPABASE.url || '').trim();
const key = (process.env.REACT_APP_SUPABASE_KEY || SUPABASE.key || '').trim();

// A chave secreta ignora todas as regras de segurança e não pode ir para o site.
if (key.startsWith('sb_secret_')) {
  throw new Error('A conexão com o Supabase está com a chave secreta. Use a chave pública (sb_publishable_...).');
}

// Link de convite ou de nova senha: guardar antes que o Supabase limpe o endereço.
const hash = typeof window !== 'undefined' ? window.location.hash : '';
export const openedWithPasswordLink = /type=(recovery|invite)/.test(hash);
export const openedWithExpiredLink = /error_code=/.test(hash);

export const supabase = url && key ? createClient(url, key) : null;

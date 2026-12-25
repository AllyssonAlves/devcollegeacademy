// Cria a conta de um aluno ou gera uma nova senha provisória. Só professores podem usar.
// Roda dentro do Supabase: a chave secreta vem do ambiente e nunca vai para o site.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://allyssonalves.github.io', 'http://localhost:3000'];
const env = (name: string) => Deno.env.get(name) ?? '';
const key = (dict: string, legacy: string) => {
  try { return JSON.parse(env(dict)).default ?? env(legacy); } catch { return env(legacy); }
};
const options = { auth: { persistSession: false, autoRefreshToken: false } };

// Sem caracteres que se confundem (l, o, 0, 1).
const CHARS = 'abcdefghijkmnpqrstuvwxyz23456789';
const newPassword = (): string => {
  const text = [...crypto.getRandomValues(new Uint8Array(10))].map((n) => CHARS[n % 32]).join('');
  return /[a-z]/.test(text) && /\d/.test(text) ? `${text.slice(0, 5)}-${text.slice(5)}` : newPassword();
};

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '';
  const headers = {
    'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin'
  };
  const reply = (body: unknown, status = 200) => Response.json(body, { status, headers });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return reply({ erro: 'metodo' }, 405);

  // Confere, com o login de quem chamou, se a pessoa é professora
  const authorization = req.headers.get('authorization') ?? '';
  const caller = createClient(env('SUPABASE_URL'), key('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY'), {
    ...options, global: { headers: { Authorization: authorization } }
  });
  const teacher = authorization ? await caller.rpc('eh_professor') : null;
  if (!teacher || teacher.error || teacher.data !== true) return reply({ erro: 'sem_permissao' }, 403);

  const admin = createClient(env('SUPABASE_URL'), key('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY'), options);
  const body = await req.json().catch(() => ({}));
  const senha = newPassword();

  if (body.acao === 'criar') {
    const nome = String(body.nome ?? '').trim().slice(0, 80);
    const email = String(body.email ?? '').trim().toLowerCase();
    if (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({ erro: 'dados' }, 400);
    const { data, error } = await admin.auth.admin.createUser({
      email, password: senha, email_confirm: true, user_metadata: { nome, senha_provisoria: true }
    });
    if (error) {
      console.error('criar', error.code, error.message);
      return error.code === 'email_exists' ? reply({ erro: 'email_existe' }, 409) : reply({ erro: 'falha' }, 500);
    }
    return reply({ id: data.user.id, email, senha });
  }

  if (body.acao === 'nova_senha') {
    const id = String(body.id ?? '');
    if (!/^[0-9a-f-]{36}$/i.test(id)) return reply({ erro: 'dados' }, 400);
    // Um professor não troca a senha de outro professor
    const target = await admin.from('professores').select('id').eq('id', id);
    if (target.error) { console.error('nova_senha', target.error.message); return reply({ erro: 'falha' }, 500); }
    if (target.data.length) return reply({ erro: 'professor' }, 403);
    const { data, error } = await admin.auth.admin.updateUserById(id, {
      password: senha, user_metadata: { senha_provisoria: true }
    });
    if (error) { console.error('nova_senha', error.code, error.message); return reply({ erro: 'falha' }, 500); }
    return reply({ id, email: data.user.email, senha });
  }

  return reply({ erro: 'acao' }, 400);
});

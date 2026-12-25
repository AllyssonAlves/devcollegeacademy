import React, { useState } from 'react';
import { supabase, openedWithExpiredLink } from '../../lib/supabase';

const message = (error) => {
  if (error.code === 'invalid_credentials') return 'E-mail ou senha incorretos.';
  if (error.code === 'email_not_confirmed') return 'Esta conta ainda não foi confirmada. Fale com a escola.';
  if (error.status === 429) return 'Muitas tentativas. Espere alguns minutos e tente de novo.';
  return 'Não foi possível conectar. Verifique a internet e tente de novo.';
};

const StudentLogin = () => {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(openedWithExpiredLink ? 'Este link expirou ou já foi usado. Peça um novo.' : '');
  const [notice, setNotice] = useState('');

  const change = (next) => { setMode(next); setError(''); setNotice(''); };

  const login = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (err) { setError(message(err)); setBusy(false); }
  };

  const reset = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    const redirectTo = `${window.location.origin}${process.env.PUBLIC_URL || ''}/aluno/`;
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    setBusy(false);
    if (err) setError(message(err));
    else setNotice('Se houver uma conta com este e-mail, você receberá um link para criar uma nova senha.');
  };

  const isLogin = mode === 'login';
  return (
    <div className="student-login">
      <h2>{isLogin ? 'Entrar' : 'Criar nova senha'}</h2>
      <form onSubmit={isLogin ? login : reset} className="student-login-form">
        <label htmlFor="student-email">E-mail</label>
        <input id="student-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        {isLogin && (
          <>
            <label htmlFor="student-password">Senha</label>
            <input id="student-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </>
        )}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Aguarde…' : isLogin ? 'Entrar' : 'Enviar link'}
        </button>
        <div role="alert" className="login-error">{error}</div>
        <div role="status" className="login-notice">{notice}</div>
      </form>
      <button type="button" className="link-button" onClick={() => change(isLogin ? 'reset' : 'login')}>
        {isLogin ? 'Esqueci minha senha' : 'Voltar para o login'}
      </button>
    </div>
  );
};

export default StudentLogin;

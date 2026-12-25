import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';

const NewPassword = ({ onDone }) => {
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (password !== repeat) { setError('As duas senhas precisam ser iguais.'); return; }
    setBusy(true); setError('');
    const { error: err } = await supabase.auth.updateUser({ password, data: { senha_provisoria: false } });
    setBusy(false);
    if (!err) onDone();
    else if (err.code === 'same_password') setError('Escolha uma senha diferente da anterior.');
    else if (err.code === 'weak_password') setError('Senha fraca. Use mais caracteres, com letras e números.');
    else setError('Não foi possível salvar a senha. Peça um novo link e tente de novo.');
  };

  return (
    <div className="student-login">
      <h2>Escolha sua senha</h2>
      <form onSubmit={save} className="student-login-form">
        <label htmlFor="new-password">Nova senha (mínimo de 8 caracteres)</label>
        <input id="new-password" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
        <label htmlFor="repeat-password">Repita a senha</label>
        <input id="repeat-password" type="password" autoComplete="new-password" minLength={8} value={repeat} onChange={(e) => setRepeat(e.target.value)} required />
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Salvando…' : 'Salvar senha'}</button>
        <div role="alert" className="login-error">{error}</div>
      </form>
    </div>
  );
};

export default NewPassword;

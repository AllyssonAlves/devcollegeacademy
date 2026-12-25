import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { createAccount } from '../../lib/account';
import { COURSES } from '../../data/courses';
import GroupOptions from './GroupOptions';
import { parsePhone } from './records';

const NewStudent = ({ groups, reload, onCreated, onClose }) => {
  const [form, setForm] = useState({ nome: '', email: '', responsavel: '', telefone: '', curso: '', turma: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value, ...(e.target.name === 'curso' && { turma: '' }) });

  const submit = async (e) => {
    e.preventDefault();
    const telefone = parsePhone(form.telefone);
    if (telefone === undefined) { setError('Confira o telefone: use DDD e número.'); return; }
    setBusy(true); setError('');
    const nome = form.nome.trim();
    const account = await createAccount(nome, form.email.trim());
    if (account.error) { setError(account.error); setBusy(false); return; }

    // A conta já existe: se algo abaixo falhar, a senha ainda precisa ser mostrada
    const results = await Promise.all([
      supabase.from('perfis').update({ responsavel: form.responsavel.trim() || null, telefone }).eq('id', account.id),
      supabase.from('matriculas').insert({ aluno_id: account.id, curso_slug: form.curso, turma_id: form.turma || null })
    ]);
    await reload();
    onCreated({
      ...account, nome, telefone,
      warning: results.some((r) => r.error) ? 'A conta foi criada, mas o contato ou a matrícula não foi salvo. Confira na ficha do aluno.' : ''
    });
  };

  return (
    <form className="tp-form" onSubmit={submit}>
      <label>Nome do aluno
        <input name="nome" value={form.nome} onChange={change} maxLength={80} pattern=".*\S.*" autoComplete="off" required />
      </label>
      <label>E-mail de acesso
        <input name="email" type="email" value={form.email} onChange={change} autoComplete="off" aria-describedby="dica-email" required />
      </label>
      <p id="dica-email" className="tp-hint">De preferência, o e-mail do responsável. Irmãos precisam de e-mails diferentes.</p>
      <label>Nome do responsável (opcional)
        <input name="responsavel" value={form.responsavel} onChange={change} maxLength={80} autoComplete="off" />
      </label>
      <label>WhatsApp do responsável (opcional)
        <input name="telefone" type="tel" value={form.telefone} onChange={change} autoComplete="off" placeholder="(88) 99999-9999" />
      </label>
      <label>Curso
        <select name="curso" value={form.curso} onChange={change} required>
          <option value="">Escolha o curso</option>
          {COURSES.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
        </select>
      </label>
      {form.curso && (
        <label>Turma
          <select name="turma" value={form.turma} onChange={change}><GroupOptions groups={groups} slug={form.curso} /></select>
        </label>
      )}
      <div role="alert" className="login-error tp-error">{error}</div>
      <div className="tp-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Criando…' : 'Criar conta'}</button>
        <button type="button" className="btn btn-secondary" disabled={busy} onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
};

export default NewStudent;

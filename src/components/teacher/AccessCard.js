import React, { useState } from 'react';
import { SITE_URL, waTo } from '../../data/site';

// Mostra a senha provisória logo depois de criada. Ela não fica guardada em lugar nenhum.
const AccessCard = ({ access, onClose }) => {
  const [copied, setCopied] = useState('');
  const { nome, email, senha, telefone, warning } = access;
  const message = [
    `Olá! O acesso de ${nome} à DevCollege Academy está pronto.`, '',
    `Entre em: ${SITE_URL}/aluno/`, `E-mail: ${email}`, `Senha provisória: ${senha}`, '',
    'No primeiro acesso, o site pede para criar uma senha nova.'
  ].join('\n');
  const copy = async () => {
    try { await navigator.clipboard.writeText(message); setCopied('Mensagem copiada.'); } catch (e) { setCopied('Não foi possível copiar. Selecione o texto e copie.'); }
  };
  return (
    <section className="tp-access" aria-label="Dados de acesso">
      <h3>Acesso de {nome}</h3>
      <dl>
        <dt>E-mail</dt><dd>{email}</dd>
        <dt>Senha provisória</dt><dd className="tp-password">{senha}</dd>
      </dl>
      <p>Envie agora: esta senha não aparece de novo. Se perder, gere outra na ficha do aluno.</p>
      {warning && <p role="alert" className="login-error tp-error">{warning}</p>}
      <div className="tp-actions">
        <a className="btn btn-primary" href={waTo(telefone, message)} target="_blank" rel="noopener noreferrer">Enviar pelo WhatsApp</a>
        <button type="button" className="btn btn-secondary" onClick={copy}>Copiar mensagem</button>
        <button type="button" className="link-button" onClick={onClose}>Fechar</button>
      </div>
      <div role="status" className="login-notice">{copied}</div>
    </section>
  );
};

export default AccessCard;

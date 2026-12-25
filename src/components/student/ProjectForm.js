import React, { useState } from 'react';

const ProjectForm = ({ initial, busy, onSubmit, onCancel }) => {
  const [form, setForm] = useState({
    titulo: initial?.titulo || '', descricao: initial?.descricao || '', link: initial?.link || ''
  });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    onSubmit({ titulo: form.titulo.trim(), descricao: form.descricao.trim(), link: form.link.trim() || null });
  };

  return (
    <form className="project-form" onSubmit={submit}>
      <div className="form-group">
        <label htmlFor="p-titulo">Nome do projeto</label>
        <input id="p-titulo" name="titulo" type="text" maxLength={120} pattern=".*\S.*" value={form.titulo} onChange={change} required />
      </div>
      <div className="form-group">
        <label htmlFor="p-descricao">O que ele faz</label>
        <textarea id="p-descricao" name="descricao" maxLength={2000} value={form.descricao} onChange={change} required />
      </div>
      <div className="form-group">
        <label htmlFor="p-link">Link (opcional)</label>
        <input id="p-link" name="link" type="url" pattern="https?://.*" title="O link deve começar com https://" placeholder="https://" value={form.link} onChange={change} />
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>Salvar</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
};

export default ProjectForm;

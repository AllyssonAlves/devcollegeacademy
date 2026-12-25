import React, { useState } from 'react';
import ProjectForm from './ProjectForm';

const StudentPortfolio = ({ projects, busy, onSave, onDelete }) => {
  const [editing, setEditing] = useState(null); // null, 'new' ou o projeto

  const save = async (data) => {
    const ok = await onSave(editing === 'new' ? null : editing.id, data);
    if (ok) setEditing(null);
  };
  const remove = (p) => {
    if (window.confirm(`Remover o projeto "${p.titulo}"?`)) onDelete(p.id);
  };

  return (
    <div className="student-portfolio">
      {editing ? (
        <ProjectForm key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? null : editing} busy={busy} onSubmit={save} onCancel={() => setEditing(null)} />
      ) : (
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>Adicionar projeto</button>
      )}
      {projects.length === 0 && !editing && <p className="sp-summary">Você ainda não adicionou projetos.</p>}
      <div className="portfolio-list">
        {projects.map((p) => (
          <div className="portfolio-card" key={p.id}>
            <div className="portfolio-info">
              <h4>{p.titulo}</h4>
              <p>{p.descricao}</p>
              {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer">Abrir projeto</a>}
              <div className="sp-card-actions">
                <button type="button" className="link-button" onClick={() => setEditing(p)}>Editar</button>
                <button type="button" className="link-button" disabled={busy} onClick={() => remove(p)}>Remover</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentPortfolio;

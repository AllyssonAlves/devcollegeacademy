import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CONTACT, waLink } from '../data/site';
import '../styles/components.css';

const EMPTY = { name: '', age: '', course: '', message: '' };

const Contact = () => {
  const { courses } = useApp();
  const [form, setForm] = useState(EMPTY);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // O site não tem servidor: o envio abre o WhatsApp com a mensagem pronta.
  const text = [
    `Olá! Meu nome é ${form.name}.`,
    form.course && `Tenho interesse em: ${form.course}.`,
    form.age && `Idade do aluno: ${form.age} anos.`,
    form.message
  ].filter(Boolean).join('\n');

  const onSubmit = (e) => {
    e.preventDefault();
    window.open(waLink(text), '_blank', 'noopener');
  };

  return (
    <section id="contato" className="contact section">
      <div className="container">
        <div className="contact-content">
          <div className="contact-info">
            <h2>Fale com a gente</h2>
            <p>Tire dúvidas sobre os cursos ou agende uma aula experimental.</p>
            <div className="contact-details">
              <div className="contact-text">
                <h4>WhatsApp</h4>
                <p><a href={waLink('Olá! Gostaria de saber mais sobre os cursos.')} target="_blank" rel="noopener noreferrer">{CONTACT.phone}</a></p>
              </div>
              <div className="contact-text">
                <h4>E-mail</h4>
                <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
              </div>
              <div className="contact-text">
                <h4>Atendimento</h4>
                <p>Remoto</p>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={onSubmit}>
            <div className="form-group">
              <label htmlFor="c-name">Nome do responsável</label>
              <input id="c-name" name="name" autoComplete="name" value={form.name} onChange={onChange} required />
            </div>
            <div className="form-group">
              <label htmlFor="c-course">Curso de interesse</label>
              <select id="c-course" name="course" value={form.course} onChange={onChange} required>
                <option value="">Escolha um curso</option>
                {courses.map((c) => <option key={c.id} value={c.title}>{c.title}</option>)}
                <option value="ajuda para escolher o curso">Ainda não sei</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="c-age">Idade do aluno</label>
              <input id="c-age" name="age" type="number" inputMode="numeric" min="5" max="99" value={form.age} onChange={onChange} />
            </div>
            <div className="form-group">
              <label htmlFor="c-message">Mensagem (opcional)</label>
              <textarea id="c-message" name="message" rows="3" value={form.message} onChange={onChange} />
            </div>
            <button type="submit" className="btn btn-primary btn-full">Continuar no WhatsApp</button>
            <p className="form-note">O site não guarda esses dados. Veja a <Link to="/privacidade">política de privacidade</Link>.</p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;

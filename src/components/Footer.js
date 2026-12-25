import React from 'react';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { CONTACT, waLink } from '../data/site';
import '../styles/components.css';

const Footer = () => {
  const { siteConfig, courses } = useApp();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-logo">
              <h3>{siteConfig?.title || 'DevCollege Academy'}</h3>
              <p>{siteConfig?.description || 'Preparando crianças para o futuro através da tecnologia'}</p>
            </div>
            <div className="social-links">
              <a href="https://www.instagram.com/devcollege" aria-label="Instagram" target="_blank" rel="noopener noreferrer">
                <img src={process.env.PUBLIC_URL + '/assets/instagram.svg'} alt="Instagram" width="20" height="20" />
              </a>
              <a href="https://www.facebook.com/devcollegeacademy" aria-label="Facebook" target="_blank" rel="noopener noreferrer">
                <img src={process.env.PUBLIC_URL + '/assets/facebook.svg'} alt="Facebook" width="20" height="20" />
              </a>
              <a href="https://wa.me/5588994814505" aria-label="WhatsApp" target="_blank" rel="noopener noreferrer">
                <img src={process.env.PUBLIC_URL + '/assets/whatsapp.svg'} alt="WhatsApp" width="20" height="20" />
              </a>
              <a href="https://www.linkedin.com/company/devcollegeacademy" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer">
                <img src={process.env.PUBLIC_URL + '/assets/linkedin.svg'} alt="LinkedIn" width="20" height="20" />
              </a>
            </div>
          </div>
          
          <div className="footer-section">
            <h4>Cursos</h4>
            <ul>
              {courses.map((course) => (
                <li key={course.id}><Link to={course.slug ? `/cursos/${course.slug}` : '/cursos'}>{course.title}</Link></li>
              ))}
            </ul>
          </div>

          <div className="footer-section">
            <h4>Contato</h4>
            <ul>
              <li><a href={waLink('Olá! Gostaria de saber mais sobre os cursos da DevCollege Academy.')} target="_blank" rel="noopener noreferrer">WhatsApp {CONTACT.phone}</a></li>
              <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
              <li><Link to="/aluno">Área do Aluno</Link></li>
              <li><Link to="/privacidade">Privacidade</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} DevCollege Academy. Todos os direitos reservados.</p>
          {process.env.REACT_APP_ENABLE_ADMIN === 'true' && (
            <div style={{marginTop:6}}>
              <a href="/admin" style={{fontSize:'0.75rem', color:'rgba(15,23,42,0.35)', textDecoration:'none'}}>Admin</a>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
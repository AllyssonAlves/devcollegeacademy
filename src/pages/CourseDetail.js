import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useApp } from '../context/AppContext';
import { assetUrl, waLink } from '../data/site';
import '../styles/components.css';

const CourseDetail = () => {
  const { slug } = useParams();
  const { courses } = useApp();
  const course = courses.find((c) => c.slug === slug);
  const title = course ? course.title : 'Curso não encontrado';

  useEffect(() => { document.title = `${title} | DevCollege Academy`; }, [title]);

  if (!course) {
    return (
      <div>
        <Header />
        <main className="container section">
          <h1>Curso não encontrado</h1>
          <p>Esse endereço não corresponde a nenhum curso.</p>
          <Link className="btn btn-primary" to="/cursos">Ver todos os cursos</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const trial = waLink(`Olá! Gostaria de agendar uma aula experimental do curso de ${course.title}.`);
  const enroll = waLink(`Olá! Quero fazer a matrícula no curso de ${course.title}.`);

  return (
    <div className="course-detail">
      <Header />
      <main>
        <section className="cd-hero" style={{ background: course.color }}>
          <div className="container cd-hero-grid">
            <div>
              <Link className="cd-back" to="/cursos">← Todos os cursos</Link>
              <h1>{course.title}</h1>
              <p className="cd-tagline">{course.tagline}</p>
              <p>{course.description}</p>
              <div className="cd-actions">
                <a className="btn cd-btn-main" href={trial} target="_blank" rel="noopener noreferrer">Agendar aula experimental</a>
                <a className="btn cd-btn-alt" href={enroll} target="_blank" rel="noopener noreferrer">Fazer matrícula</a>
              </div>
            </div>
            {course.image && <img className="cd-art" src={assetUrl(course.image)} alt="" />}
          </div>
        </section>

        <section className="container cd-body">
          <div className="cd-modules">
            <h2>O que o aluno vai aprender</h2>
            <ol>
              {(course.lessons || []).map((lesson) => (
                <li key={lesson.id}>
                  <h3>{lesson.title}</h3>
                  {lesson.description && <p>{lesson.description}</p>}
                </li>
              ))}
            </ol>
          </div>
          <aside className="cd-side">
            <dl>
              {course.ageRange && <><dt>Idade</dt><dd>{course.ageRange}</dd></>}
              <dt>Duração</dt>
              <dd>{course.duration}{course.classes ? `, ${course.classes} aulas` : ''}</dd>
              <dt>Formato</dt><dd>Online</dd>
              {course.project && <><dt>Projeto final</dt><dd>{course.project}</dd></>}
              {course.trial && <><dt>Aula experimental</dt><dd>{course.trial}</dd></>}
            </dl>
            <a className="btn btn-primary btn-full" href={trial} target="_blank" rel="noopener noreferrer">Agendar pelo WhatsApp</a>
          </aside>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default CourseDetail;

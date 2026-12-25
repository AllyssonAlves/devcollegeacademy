import React from 'react';
import { Link } from 'react-router-dom';
import { assetUrl, waLink } from '../data/site';

const CourseCard = ({ course }) => {
  const trial = waLink(`Olá! Gostaria de agendar uma aula experimental do curso de ${course.title}.`);
  return (
    <article className="course-card card">
      <div className="course-banner" style={{ background: course.color || 'var(--gradient)' }}>
        {course.image && <img src={assetUrl(course.image)} alt="" loading="lazy" />}
      </div>
      <div className="course-content">
        <h3>{course.title}</h3>
        {course.tagline && <p className="course-tagline">{course.tagline}</p>}
        <p>{course.description}</p>
        <div className="course-facts">
          <span>{course.duration}</span>
          {course.classes && <span>{course.classes} aulas</span>}
          {course.ageRange && <span>{course.ageRange}</span>}
        </div>
        <div className="course-actions">
          {course.slug && <Link to={`/cursos/${course.slug}`} className="btn btn-primary">Ver o curso</Link>}
          <a href={trial} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">Aula experimental</a>
        </div>
      </div>
    </article>
  );
};

export default CourseCard;

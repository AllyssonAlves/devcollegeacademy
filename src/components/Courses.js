import React from 'react';
import { useApp } from '../context/AppContext';
import CourseCard from './CourseCard';
import '../styles/components.css';

const Courses = ({ heading: Heading = 'h2' }) => {
  const { courses } = useApp();
  return (
    <section id="cursos" className="courses section">
      <div className="container">
        <div className="section-title">
          <Heading>Nossos Cursos</Heading>
          <p>Em todos eles, o aluno termina com um projeto próprio para mostrar</p>
        </div>
        <div className="courses-grid">
          {courses.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
      </div>
    </section>
  );
};

export default Courses;

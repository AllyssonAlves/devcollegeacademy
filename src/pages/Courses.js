import React, { useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CourseList from '../components/Courses';
import Plans from '../components/Plans';

const Courses = () => {
  useEffect(() => { document.title = 'Cursos | DevCollege Academy'; }, []);
  return (
    <div className="courses-page">
      <Header />
      <main>
        <CourseList heading="h1" />
        <Plans />
      </main>
      <Footer />
    </div>
  );
};

export default Courses;

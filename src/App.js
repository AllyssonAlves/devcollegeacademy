import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Home from './pages/Home';
import Admin from './pages/Admin';
import StudentArea from './pages/StudentArea';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import ScrollToTop from './components/ScrollToTop';
import './styles/index.css';

function App() {
  return (
    <AppProvider>
      <div className="App">
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          {(process.env.NODE_ENV === 'development' || process.env.REACT_APP_ENABLE_ADMIN === 'true') && (
            <Route path="/admin" element={<Admin />} />
          )}
          <Route path="/aluno" element={<StudentArea />} />
          <Route path="/cursos" element={<Courses />} />
          <Route path="/cursos/:slug" element={<CourseDetail />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
    </AppProvider>
  );
}

export default App;